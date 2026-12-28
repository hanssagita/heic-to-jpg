use serde::Serialize;

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HealthStatus {
    pub app_name: String,
    pub version: String,
    pub target_os: String,
    pub status: String,
}

pub fn build_health_status() -> HealthStatus {
    HealthStatus {
        app_name: env!("CARGO_PKG_NAME").to_string(),
        version: env!("CARGO_PKG_VERSION").to_string(),
        target_os: std::env::consts::OS.to_string(),
        status: "ok".to_string(),
    }
}

#[tauri::command]
pub fn health_check() -> HealthStatus {
    build_health_status()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn build_health_status_returns_expected_metadata() {
        let result = build_health_status();

        assert_eq!(result.app_name, "heic-to-jpg");
        assert_eq!(result.version, env!("CARGO_PKG_VERSION"));
        assert!(!result.target_os.is_empty());
        assert_eq!(result.status, "ok");
    }

    #[test]
    fn health_status_serializes_with_camel_case_keys() {
        let result = build_health_status();
        let json = serde_json::to_value(&result).expect("HealthStatus should serialize to JSON");

        assert_eq!(json["appName"], "heic-to-jpg");
        assert_eq!(json["version"], env!("CARGO_PKG_VERSION"));
        assert_eq!(json["targetOs"], std::env::consts::OS);
        assert_eq!(json["status"], "ok");
        assert!(json.get("app_name").is_none());
        assert!(json.get("target_os").is_none());
    }
}
