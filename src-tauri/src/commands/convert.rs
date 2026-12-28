use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use tauri::ipc::Channel;
use tauri::State;

use crate::core::batch::{run_batch, BatchItemInput, BatchSummary, ConversionEvent};
use crate::core::libheif_decoder::LibHeifDecoder;
use crate::core::paths::OutputDestination;
use crate::core::scanner::{scan_inputs as scan_core_inputs, ScanResult};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum OutputMode {
    SameFolder,
    CustomFolder,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ConvertRequest {
    pub items: Vec<BatchItemInput>,
    pub quality: u8,
    pub output_mode: OutputMode,
    pub custom_output_dir: Option<PathBuf>,
}

pub struct RunningGuard(Arc<AtomicBool>);

impl Drop for RunningGuard {
    fn drop(&mut self) {
        self.0.store(false, Ordering::Release);
    }
}

#[derive(Default)]
pub struct ConversionState {
    running: Arc<AtomicBool>,
    cancel: Arc<AtomicBool>,
}

impl ConversionState {
    pub fn try_start(&self) -> Result<(RunningGuard, Arc<AtomicBool>), String> {
        self.running
            .compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)
            .map_err(|_| "A conversion is already in progress.".to_string())?;
        self.cancel.store(false, Ordering::Release);
        Ok((
            RunningGuard(Arc::clone(&self.running)),
            Arc::clone(&self.cancel),
        ))
    }

    pub fn request_cancel(&self) {
        self.cancel.store(true, Ordering::Release);
    }
}

pub fn to_output_destination(
    mode: OutputMode,
    custom_dir: Option<&Path>,
) -> Result<OutputDestination, String> {
    match mode {
        OutputMode::SameFolder => Ok(OutputDestination::SameFolder),
        OutputMode::CustomFolder => custom_dir
            .filter(|p| !p.to_string_lossy().trim().is_empty())
            .map(|p| OutputDestination::CustomFolder(p.to_path_buf()))
            .ok_or_else(|| "Choose a destination folder first.".to_string()),
    }
}

#[tauri::command]
pub async fn scan_inputs(paths: Vec<PathBuf>) -> Result<ScanResult, String> {
    tauri::async_runtime::spawn_blocking(move || scan_core_inputs(&paths))
        .await
        .map_err(|e| format!("Could not scan files: {e}"))?
}

#[tauri::command]
pub async fn start_conversion(
    request: ConvertRequest,
    on_event: Channel<ConversionEvent>,
    state: State<'_, ConversionState>,
) -> Result<BatchSummary, String> {
    let destination =
        to_output_destination(request.output_mode, request.custom_output_dir.as_deref())?;
    let (guard, cancel) = state.try_start()?;
    tauri::async_runtime::spawn_blocking(move || {
        let _guard = guard;
        let decoder = LibHeifDecoder::new()?;
        run_batch(
            &request.items,
            &destination,
            request.quality,
            &decoder,
            &cancel,
            |ev| {
                let _ = on_event.send(ev);
            },
        )
    })
    .await
    .map_err(|e| format!("Conversion stopped unexpectedly: {e}"))?
}

#[tauri::command]
pub fn cancel_conversion(state: State<'_, ConversionState>) -> Result<(), String> {
    state.request_cancel();
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn deserializes_camel_case_convert_request() {
        let raw = r#"{"items":[{"id":"1","sourcePath":"a.heic","relativeDir":""}],"quality":92,"outputMode":"customFolder","customOutputDir":"out"}"#;
        let req: ConvertRequest = serde_json::from_str(raw).expect("parse");
        assert_eq!(req.quality, 92);
        assert_eq!(req.output_mode, OutputMode::CustomFolder);
        assert_eq!(req.custom_output_dir.as_deref(), Some(Path::new("out")));
        assert_eq!(req.items[0].source_path, Path::new("a.heic"));
    }

    #[test]
    fn maps_output_modes_and_rejects_empty_custom_dir() {
        assert_eq!(
            to_output_destination(OutputMode::SameFolder, None).expect("same"),
            OutputDestination::SameFolder
        );
        assert_eq!(
            to_output_destination(OutputMode::CustomFolder, Some(Path::new("out"))).expect("ok"),
            OutputDestination::CustomFolder(PathBuf::from("out"))
        );
        for bad in [None, Some(Path::new("")), Some(Path::new("   "))] {
            assert!(to_output_destination(OutputMode::CustomFolder, bad).is_err());
        }
    }

    #[test]
    fn conversion_state_guards_concurrency_resets_on_drop_and_cancels() {
        let state = ConversionState::default();
        let (guard, cancel) = state.try_start().expect("first");
        assert!(state.try_start().is_err());
        state.request_cancel();
        assert!(cancel.load(Ordering::Acquire));
        drop(guard);
        let (_guard2, cancel2) = state.try_start().expect("restart");
        assert!(!cancel2.load(Ordering::Acquire));
    }
}
