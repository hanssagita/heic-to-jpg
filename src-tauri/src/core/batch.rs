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

#[cfg(test)]
mod tests {
    use super::*;
    use crate::core::decoder::DecodedImage;
    use std::path::Path;
    use std::sync::{Arc, Mutex};
    use tempfile::tempdir;

    struct StubDec {
        calls: AtomicUsize,
        cancel_first: Option<Arc<AtomicBool>>,
    }
    impl HeicDecoder for StubDec {
        fn decode(&self, path: &Path) -> Result<DecodedImage, String> {
            let n = self.calls.fetch_add(1, Ordering::Relaxed);
            if path.file_name().and_then(|s| s.to_str()) == Some("bad.heic") {
                return Err("corrupt".into());
            }
            if let Some(f) = &self.cancel_first {
                if n == 0 {
                    f.store(true, Ordering::Release);
                }
            }
            Ok(DecodedImage {
                width: 2,
                height: 2,
                rgb: vec![128; 12],
                exif: None,
                icc_profile: None,
            })
        }
    }
    fn item(id: &str, src: &str, rel: &str) -> BatchItemInput {
        BatchItemInput {
            id: id.into(),
            source_path: src.into(),
            relative_dir: rel.into(),
        }
    }

    #[test]
    fn caps_threads_handles_empty_and_invalid_quality() {
        assert_eq!([0, 1, 2, 4, 8].map(capped_worker_threads), [1, 1, 1, 3, 7]);
        let dir = tempdir().expect("tmp");
        let dest = OutputDestination::CustomFolder(dir.path().to_path_buf());
        let (dec, can) = (
            StubDec {
                calls: 0.into(),
                cancel_first: None,
            },
            AtomicBool::new(false),
        );
        assert!(run_batch(&[], &dest, 0, &dec, &can, |_| {}).is_err());
        let evs = Mutex::new(Vec::new());
        let sum = run_batch(&[], &dest, 92, &dec, &can, |e| {
            evs.lock().expect("lk").push(e)
        })
        .expect("ok");
        assert_eq!(
            sum,
            BatchSummary {
                succeeded: 0,
                failed: 0,
                cancelled: 0
            }
        );
        assert_eq!(evs.lock().expect("lk").len(), 2);
    }

    #[test]
    fn runs_parallel_isolates_failures_and_serializes_camel_case() {
        let dir = tempdir().expect("tmp");
        let dest = OutputDestination::CustomFolder(dir.path().to_path_buf());
        let dec = StubDec {
            calls: 0.into(),
            cancel_first: None,
        };
        let items = [
            item("1", "a/IMG.HEIC", ""),
            item("2", "b/IMG.HEIC", ""),
            item("3", "c/bad.heic", ""),
            item("4", "d/x.heic", "../x"),
        ];
        let evs = Mutex::new(Vec::new());
        let sum = run_batch(&items, &dest, 85, &dec, &AtomicBool::new(false), |e| {
            evs.lock().expect("lk").push(e)
        })
        .expect("ok");
        assert_eq!(
            sum,
            BatchSummary {
                succeeded: 2,
                failed: 2,
                cancelled: 0
            }
        );
        assert!(dir.path().join("IMG.jpg").exists() && dir.path().join("IMG (1).jpg").exists());
        let evs = evs.lock().expect("lk");
        assert_eq!(evs.first(), Some(&ConversionEvent::Started { total: 4 }));
        assert_eq!(
            evs.last(),
            Some(&ConversionEvent::Finished {
                succeeded: 2,
                failed: 2,
                cancelled: 0
            })
        );
        let done = evs
            .iter()
            .find(|e| matches!(e, ConversionEvent::ItemCompleted { .. }))
            .expect("done");
        let json = serde_json::to_value(done).expect("json");
        assert!(
            json["type"] == "itemCompleted"
                && json.get("outputPath").is_some()
                && json.get("outputSizeBytes").is_some()
                && json.get("output_path").is_none()
                && json.get("output_size_bytes").is_none()
        );
    }

    #[test]
    fn honors_pre_cancel_and_mid_batch_cancel() {
        let dir = tempdir().expect("tmp");
        let dest = OutputDestination::CustomFolder(dir.path().to_path_buf());
        let dec = StubDec {
            calls: 0.into(),
            cancel_first: None,
        };
        let items = [item("1", "a/1.heic", ""), item("2", "a/2.heic", "")];
        assert_eq!(
            run_batch(&items, &dest, 90, &dec, &AtomicBool::new(true), |_| {})
                .expect("pre")
                .cancelled,
            2
        );
        assert_eq!(dec.calls.load(Ordering::Relaxed), 0);
        let flag = Arc::new(AtomicBool::new(false));
        let dec2 = StubDec {
            calls: 0.into(),
            cancel_first: Some(flag.clone()),
        };
        let sum2 = run_batch(&items, &dest, 90, &dec2, &flag, |_| {}).expect("mid");
        assert!(sum2.failed == 0 && sum2.succeeded >= 1 && sum2.succeeded + sum2.cancelled == 2);
    }
}
