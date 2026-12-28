use std::collections::HashSet;
use std::fs;
use std::path::{Component, Path, PathBuf};

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum OutputDestination {
    SameFolder,
    CustomFolder(PathBuf),
}

fn normalize_relative_dir(relative_dir: &Path) -> Result<PathBuf, String> {
    let mut clean = PathBuf::new();
    for component in relative_dir.components() {
        match component {
            Component::Normal(part) => clean.push(part),
            Component::CurDir => {}
            Component::ParentDir | Component::RootDir | Component::Prefix(_) => {
                return Err(format!(
                    "Unsafe relative folder: {}",
                    relative_dir.display()
                ));
            }
        }
    }
    Ok(clean)
}

pub fn resolve_output_dir(
    source_path: &Path,
    relative_dir: &Path,
    destination: &OutputDestination,
) -> Result<PathBuf, String> {
    match destination {
        OutputDestination::SameFolder => source_path
            .parent()
            .filter(|p| !p.as_os_str().is_empty())
            .map(Path::to_path_buf)
            .ok_or_else(|| format!("Photo has no parent folder: {}", source_path.display())),
        OutputDestination::CustomFolder(root) => {
            let clean = normalize_relative_dir(relative_dir)?;
            if clean.as_os_str().is_empty() {
                Ok(root.clone())
            } else {
                Ok(root.join(clean))
            }
        }
    }
}

#[derive(Debug, Default)]
pub struct PathAllocator {
    reserved: HashSet<String>,
    seeded_dirs: HashSet<String>,
}

impl PathAllocator {
    pub fn new() -> Self {
        Self::default()
    }

    fn seed_dir(&mut self, output_dir: &Path) {
        let dir_key = output_dir.to_string_lossy().to_lowercase();
        if !self.seeded_dirs.insert(dir_key) {
            return;
        }
        if let Ok(entries) = fs::read_dir(output_dir) {
            for entry in entries.flatten() {
                let key = entry.path().to_string_lossy().to_lowercase();
                self.reserved.insert(key);
            }
        }
    }

    pub fn reserve(&mut self, output_dir: &Path, stem: &str) -> PathBuf {
        self.seed_dir(output_dir);
        let mut index = 0usize;
        loop {
            let name = if index == 0 {
                format!("{stem}.jpg")
            } else {
                format!("{stem} ({index}).jpg")
            };
            let candidate = output_dir.join(name);
            let key = candidate.to_string_lossy().to_lowercase();
            if self.reserved.insert(key) {
                return candidate;
            }
            index += 1;
        }
    }

    pub fn allocate_for_source(
        &mut self,
        source_path: &Path,
        relative_dir: &Path,
        destination: &OutputDestination,
    ) -> Result<PathBuf, String> {
        let stem = source_path
            .file_stem()
            .map(|s| s.to_string_lossy().into_owned())
            .filter(|s| !s.is_empty())
            .ok_or_else(|| format!("Photo has no file name: {}", source_path.display()))?;
        let dir = resolve_output_dir(source_path, relative_dir, destination)?;
        Ok(self.reserve(&dir, &stem))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;

    #[test]
    fn resolves_destinations_and_rejects_traversal() {
        let same = resolve_output_dir(
            Path::new("photos/IMG_1.HEIC"),
            Path::new(""),
            &OutputDestination::SameFolder,
        )
        .expect("same");
        assert_eq!(same, Path::new("photos"));
        assert!(resolve_output_dir(
            Path::new("bare.heic"),
            Path::new(""),
            &OutputDestination::SameFolder
        )
        .is_err());

        let custom = OutputDestination::CustomFolder(PathBuf::from("out"));
        assert_eq!(
            resolve_output_dir(Path::new("src/IMG_1.HEIC"), Path::new(""), &custom).expect("flat"),
            Path::new("out")
        );
        assert_eq!(
            resolve_output_dir(
                Path::new("src/IMG_1.HEIC"),
                Path::new("./Day1/Beach"),
                &custom
            )
            .expect("mirror"),
            Path::new("out/Day1/Beach")
        );
        assert!(
            resolve_output_dir(Path::new("src/a.heic"), Path::new("../escape"), &custom).is_err()
        );
        assert!(resolve_output_dir(Path::new("src/a.heic"), Path::new("/etc"), &custom).is_err());
    }

    #[test]
    fn avoids_disk_in_batch_case_and_unicode_collisions() {
        let dir = tempdir().expect("tempdir");
        fs::write(dir.path().join("IMG_1.jpg"), b"x").expect("seed 0");
        fs::write(dir.path().join("IMG_1 (1).jpg"), b"x").expect("seed 1");
        let dest = OutputDestination::CustomFolder(dir.path().to_path_buf());
        let mut alloc = PathAllocator::new();

        let p2 = alloc
            .allocate_for_source(Path::new("s/IMG_1.HEIC"), Path::new(""), &dest)
            .expect("disk");
        let p3 = alloc
            .allocate_for_source(Path::new("s/img_1.HEIC"), Path::new("."), &dest)
            .expect("case");
        let u = alloc
            .allocate_for_source(
                Path::new("Liburan Bali 2026/foto pantai.HEIC"),
                Path::new("Liburan Bali 2026"),
                &dest,
            )
            .expect("unicode");
        assert_eq!(p2, dir.path().join("IMG_1 (2).jpg"));
        assert_eq!(p3, dir.path().join("img_1 (3).jpg"));
        assert_eq!(u, dir.path().join("Liburan Bali 2026/foto pantai.jpg"));
    }
}
