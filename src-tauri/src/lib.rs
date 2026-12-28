pub mod commands;
pub mod core;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .manage(commands::convert::ConversionState::default())
        .invoke_handler(tauri::generate_handler![
            commands::health::health_check,
            commands::convert::scan_inputs,
            commands::convert::start_conversion,
            commands::convert::cancel_conversion,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
