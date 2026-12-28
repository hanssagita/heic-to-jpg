use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};

use rayon::prelude::*;
use rayon::ThreadPoolBuilder;
use serde::{Deserialize, Serialize};

use crate::core::decoder::HeicDecoder;
use crate::core::encoder::convert_file;
use crate::core::paths::{OutputDestination, PathAllocator};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BatchItemInput {
    pub id: String,
    pub source_path: PathBuf,
    pub relative_dir: PathBuf,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum ConversionEvent {
    Started {
        total: usize,
    },
    ItemStarted {
        id: String,
    },
    #[serde(rename_all = "camelCase")]
    ItemCompleted {
        id: String,
        output_path: PathBuf,
        output_size_bytes: u64,
    },
    ItemFailed {
        id: String,
        error: String,
    },
    ItemCancelled {
        id: String,
    },
    Finished {
        succeeded: usize,
        failed: usize,
        cancelled: usize,
    },
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BatchSummary {
    pub succeeded: usize,
    pub failed: usize,
    pub cancelled: usize,
}

pub fn capped_worker_threads(logical_cores: usize) -> usize {
    logical_cores.saturating_sub(1).max(1)
}

pub fn run_batch<F>(
    items: &[BatchItemInput],
    destination: &OutputDestination,
    quality: u8,
    decoder: &dyn HeicDecoder,
    cancel: &AtomicBool,
    on_event: F,
) -> Result<BatchSummary, String>
where
    F: Fn(ConversionEvent) + Send + Sync,
{
    if !(1..=100).contains(&quality) {
        return Err(format!("Quality must be between 1 and 100 (got {quality})"));
    }
    if items.is_empty() {
        on_event(ConversionEvent::Started { total: 0 });
        on_event(ConversionEvent::Finished {
            succeeded: 0,
            failed: 0,
            cancelled: 0,
        });
        return Ok(BatchSummary {
            succeeded: 0,
            failed: 0,
            cancelled: 0,
        });
    }
    if cancel.load(Ordering::Acquire) {
        on_event(ConversionEvent::Started { total: items.len() });
        for item in items {
            on_event(ConversionEvent::ItemCancelled {
                id: item.id.clone(),
            });
        }
        on_event(ConversionEvent::Finished {
            succeeded: 0,
            failed: 0,
            cancelled: items.len(),
        });
        return Ok(BatchSummary {
            succeeded: 0,
            failed: 0,
            cancelled: items.len(),
        });
    }

    let cores = std::thread::available_parallelism()
        .map(usize::from)
        .unwrap_or(1);
    let threads = capped_worker_threads(cores).min(items.len()).max(1);
    let pool = ThreadPoolBuilder::new()
        .num_threads(threads)
        .build()
        .map_err(|e| format!("Could not start converter threads: {e}"))?;

    let mut alloc = PathAllocator::new();
    let planned: Vec<(&BatchItemInput, Result<PathBuf, String>)> = items
        .iter()
        .map(|it| {
            (
                it,
                alloc.allocate_for_source(&it.source_path, &it.relative_dir, destination),
            )
        })
        .collect();
    let (ok, err, can) = (
        AtomicUsize::new(0),
        AtomicUsize::new(0),
        AtomicUsize::new(0),
    );

    on_event(ConversionEvent::Started { total: items.len() });
    pool.install(|| {
        planned.par_iter().for_each(|(item, dest_res)| {
            let id = item.id.clone();
            if cancel.load(Ordering::Acquire) {
                can.fetch_add(1, Ordering::Relaxed);
                on_event(ConversionEvent::ItemCancelled { id });
                return;
            }
            on_event(ConversionEvent::ItemStarted { id: id.clone() });
            let ev = match dest_res {
                Err(error) => {
                    err.fetch_add(1, Ordering::Relaxed);
                    ConversionEvent::ItemFailed {
                        id,
                        error: error.clone(),
                    }
                }
                Ok(dest) => match convert_file(decoder, &item.source_path, dest, quality) {
                    Ok(bytes) => {
                        ok.fetch_add(1, Ordering::Relaxed);
                        ConversionEvent::ItemCompleted {
                            id,
                            output_path: dest.clone(),
                            output_size_bytes: bytes,
                        }
                    }
                    Err(error) => {
                        err.fetch_add(1, Ordering::Relaxed);
                        ConversionEvent::ItemFailed { id, error }
                    }
                },
            };
            on_event(ev);
        });
    });

    let (succeeded, failed, cancelled) = (
        ok.load(Ordering::Relaxed),
        err.load(Ordering::Relaxed),
        can.load(Ordering::Relaxed),
    );
    on_event(ConversionEvent::Finished {
        succeeded,
        failed,
        cancelled,
    });
    Ok(BatchSummary {
        succeeded,
        failed,
        cancelled,
    })
}
