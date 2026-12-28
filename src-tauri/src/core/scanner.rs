use std::collections::HashSet;
use std::fs;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use walkdir::WalkDir;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScannedPhoto {
    pub source_path: PathBuf,
    pub file_name: String,
    pub size_bytes: u64,
    pub relative_dir: PathBuf,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanResult {
    pub items: Vec<ScannedPhoto>,
    pub skipped_count: usize,
}

pub fn is_supported_heic(path: &Path) -> bool {
    path.extension()
        .and_then(|ext| ext.to_str())
        .is_some_and(|ext| ext.eq_ignore_ascii_case("heic") || ext.eq_ignore_ascii_case("heif"))
}

fn push_photo(
    path: &Path,
    size_bytes: u64,
    relative_dir: PathBuf,
    seen: &mut HashSet<PathBuf>,
    items: &mut Vec<ScannedPhoto>,
) {
    let key = fs::canonicalize(path).unwrap_or_else(|_| path.to_path_buf());
    if !seen.insert(key) {
        return;
    }
    let file_name = path
        .file_name()
        .map(|n| n.to_string_lossy().into_owned())
        .unwrap_or_default();
    items.push(ScannedPhoto {
        source_path: path.to_path_buf(),
        file_name,
        size_bytes,
        relative_dir,
    });
}

pub fn scan_inputs(inputs: &[PathBuf]) -> Result<ScanResult, String> {
    let mut seen = HashSet::new();
    let mut items = Vec::new();
    let mut skipped_count = 0usize;

    for input in inputs {
        let meta =
            fs::metadata(input).map_err(|e| format!("Could not read {}: {e}", input.display()))?;
        if meta.is_file() {
            if is_supported_heic(input) {
                push_photo(input, meta.len(), PathBuf::new(), &mut seen, &mut items);
            } else {
                skipped_count += 1;
            }
            continue;
        }
        if !meta.is_dir() {
            continue;
        }
        for entry in WalkDir::new(input).follow_links(false) {
            let Ok(entry) = entry else {
                skipped_count += 1;
                continue;
            };
            if !entry.file_type().is_file() {
                continue;
            }
            let path = entry.path();
            if !is_supported_heic(path) {
                skipped_count += 1;
                continue;
            }
            let rel = path
                .parent()
                .and_then(|p| p.strip_prefix(input).ok())
                .map(Path::to_path_buf)
                .unwrap_or_default();
            let size = entry.metadata().map(|m| m.len()).unwrap_or(0);
            push_photo(path, size, rel, &mut seen, &mut items);
        }
    }

    items.sort_by(|a, b| {
        (&a.relative_dir, &a.file_name, &a.source_path).cmp(&(
            &b.relative_dir,
            &b.file_name,
            &b.source_path,
        ))
    });

    Ok(ScanResult {
        items,
        skipped_count,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;

    fn touch(root: &Path, rel: &str) -> PathBuf {
        let p = root.join(rel);
        if let Some(parent) = p.parent() {
            fs::create_dir_all(parent).expect("create parent");
        }
        fs::write(&p, b"img").expect("write file");
        p
    }

    #[test]
    fn filters_heic_heif_recursively_dedupes_and_handles_edge_cases() {
        let dir = tempdir().expect("tempdir");
        let empty = scan_inputs(&[dir.path().to_path_buf()]).expect("empty");
        assert_eq!(
            empty,
            ScanResult {
                items: vec![],
                skipped_count: 0
            }
        );
        assert!(scan_inputs(&[dir.path().join("missing.heic")]).is_err());

        let root_heic = touch(dir.path(), "a.HEIC");
        touch(dir.path(), "Day1/b.heic");
        touch(dir.path(), "Day1/Beach/c.Heif");
        touch(dir.path(), "d.HEIF");
        for skip in ["live.MOV", "edit.AAE", "old.JPG", "noext"] {
            touch(dir.path(), skip);
        }

        let res = scan_inputs(&[dir.path().to_path_buf(), root_heic]).expect("scan");
        let got: Vec<(&str, &Path)> = res
            .items
            .iter()
            .map(|i| (i.file_name.as_str(), i.relative_dir.as_path()))
            .collect();
        assert_eq!(
            got,
            vec![
                ("a.HEIC", Path::new("")),
                ("d.HEIF", Path::new("")),
                ("b.heic", Path::new("Day1")),
                ("c.Heif", Path::new("Day1/Beach")),
            ]
        );
        assert_eq!(res.skipped_count, 4);
        assert!(res.items.iter().all(|i| i.size_bytes == 3));

        let json = serde_json::to_value(&res).expect("serialize");
        assert_eq!(json["skippedCount"], 4);
        assert!(json.get("skipped_count").is_none());
        assert_eq!(json["items"][0]["fileName"], "a.HEIC");
        assert_eq!(json["items"][0]["sizeBytes"], 3);
        assert!(json["items"][0].get("sourcePath").is_some());
        assert!(json["items"][0].get("relativeDir").is_some());
    }
}
