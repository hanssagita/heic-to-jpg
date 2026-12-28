use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::Path;
use std::sync::atomic::{AtomicU64, Ordering};

use img_parts::jpeg::Jpeg;
use img_parts::{ImageEXIF, ImageICC};
use jpeg_encoder::{ColorType, Encoder};

use crate::core::decoder::{DecodedImage, HeicDecoder};
use crate::core::exif::normalize_exif_orientation;

static TMP_COUNTER: AtomicU64 = AtomicU64::new(0);

pub fn encode_jpeg(image: &DecodedImage, quality: u8) -> Result<Vec<u8>, String> {
    if !(1..=100).contains(&quality) {
        return Err(format!("Quality must be between 1 and 100 (got {quality})"));
    }
    if image.width == 0 || image.height == 0 {
        return Err("Image dimensions must be greater than zero".to_string());
    }
    let w = u16::try_from(image.width).map_err(|_| "Image width exceeds JPEG limit".to_string())?;
    let h =
        u16::try_from(image.height).map_err(|_| "Image height exceeds JPEG limit".to_string())?;
    let expected = usize::from(w)
        .checked_mul(usize::from(h))
        .and_then(|px| px.checked_mul(3))
        .ok_or_else(|| "Image size overflow".to_string())?;
    if image.rgb.len() != expected {
        return Err(format!(
            "RGB buffer size mismatch: expected {expected}, got {}",
            image.rgb.len()
        ));
    }

    let mut raw_jpeg = Vec::new();
    Encoder::new(&mut raw_jpeg, quality)
        .encode(&image.rgb, w, h, ColorType::Rgb)
        .map_err(|e| format!("JPEG encoding failed: {e}"))?;

    if image.exif.is_none() && image.icc_profile.is_none() {
        return Ok(raw_jpeg);
    }

    let mut jpeg = Jpeg::from_bytes(raw_jpeg.into())
        .map_err(|e| format!("Could not prepare JPEG metadata: {e}"))?;
    if let Some(exif) = image.exif.as_deref().and_then(normalize_exif_orientation) {
        jpeg.set_exif(Some(exif.into()));
    }
    if let Some(icc) = image.icc_profile.as_deref().filter(|b| !b.is_empty()) {
        jpeg.set_icc_profile(Some(icc.to_vec().into()));
    }
    let mut out = Vec::new();
    jpeg.encoder()
        .write_to(&mut out)
        .map_err(|e| format!("Could not write JPEG metadata: {e}"))?;
    Ok(out)
}

pub fn write_file_atomic(dest: &Path, bytes: &[u8]) -> Result<u64, String> {
    let parent = dest
        .parent()
        .filter(|p| !p.as_os_str().is_empty())
        .unwrap_or_else(|| Path::new("."));
    fs::create_dir_all(parent)
        .map_err(|e| format!("Could not create folder {}: {e}", parent.display()))?;
    let seq = TMP_COUNTER.fetch_add(1, Ordering::Relaxed);
    let tmp_path = parent.join(format!(".heic-to-jpg.{}.{seq}.tmp", std::process::id()));

    let write_res = (|| -> Result<(), String> {
        let mut file = OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&tmp_path)
            .map_err(|e| format!("Could not create temp file: {e}"))?;
        file.write_all(bytes)
            .map_err(|e| format!("Could not write photo: {e}"))?;
        file.flush()
            .map_err(|e| format!("Could not flush photo: {e}"))?;
        Ok(())
    })();
    if let Err(err) = write_res {
        let _ = fs::remove_file(&tmp_path);
        return Err(err);
    }
    if let Err(e) = fs::rename(&tmp_path, dest) {
        let _ = fs::remove_file(&tmp_path);
        return Err(format!("Could not save {}: {e}", dest.display()));
    }
    Ok(bytes.len() as u64)
}

pub fn convert_file(
    decoder: &dyn HeicDecoder,
    source: &Path,
    dest: &Path,
    quality: u8,
) -> Result<u64, String> {
    let decoded = decoder.decode(source)?;
    let bytes = encode_jpeg(&decoded, quality)?;
    write_file_atomic(dest, &bytes)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::core::decoder::FakeDecoder;
    use tempfile::tempdir;

    fn sample_image(exif: Option<Vec<u8>>, icc_profile: Option<Vec<u8>>) -> DecodedImage {
        let rgb = (0..32u32 * 32)
            .flat_map(|i| {
                let (x, y) = (i % 32, i / 32);
                [
                    ((x * 8 + y * 5) % 256) as u8,
                    (((y * 7) ^ (x * 13)) % 256) as u8,
                    (((x + y) * 11) % 256) as u8,
                ]
            })
            .collect();
        DecodedImage {
            width: 32,
            height: 32,
            rgb,
            exif,
            icc_profile,
        }
    }

    fn be_exif(orientation: u16) -> (Vec<u8>, Vec<u8>) {
        let mut tiff =
            b"MM\x00\x2A\x00\x00\x00\x08\x00\x01\x01\x12\x00\x03\x00\x00\x00\x01".to_vec();
        tiff.extend_from_slice(&orientation.to_be_bytes());
        tiff.extend_from_slice(&[0, 0, 0, 0, 0, 0]);
        let mut heif = 6u32.to_be_bytes().to_vec();
        heif.extend_from_slice(b"Exif\0\0");
        heif.extend_from_slice(&tiff);
        (heif, tiff)
    }

    #[test]
    fn encodes_jpeg_with_quality_delta_normalized_exif_and_icc() {
        let (heif_exif, _) = be_exif(6);
        let (_, expected_tiff) = be_exif(1);
        let icc = b"fake-display-p3-icc-profile".to_vec();
        let img = sample_image(Some(heif_exif), Some(icc.clone()));
        let q60 = encode_jpeg(&img, 60).expect("q60");
        let q95 = encode_jpeg(&img, 95).expect("q95");
        assert!(q95.starts_with(&[0xFF, 0xD8]) && q95.len() > q60.len());
        let parsed = Jpeg::from_bytes(q95.into()).expect("parse jpeg");
        assert_eq!(parsed.exif().as_deref(), Some(expected_tiff.as_slice()));
        assert_eq!(parsed.icc_profile().as_deref(), Some(icc.as_slice()));
    }

    #[test]
    fn rejects_invalid_quality_and_dimensions() {
        let img = sample_image(None, None);
        assert!(encode_jpeg(&img, 0).is_err() && encode_jpeg(&img, 101).is_err());
        let zero = DecodedImage {
            width: 0,
            ..img.clone()
        };
        let bad = DecodedImage {
            rgb: vec![0; 10],
            ..img
        };
        assert!(encode_jpeg(&zero, 92).is_err() && encode_jpeg(&bad, 92).is_err());
    }

    #[test]
    fn convert_file_writes_atomically_and_cleans_tmp() {
        let dir = tempdir().expect("tempdir");
        let out = dir.path().join("Day1/photo.jpg");
        let ok = FakeDecoder {
            result: Ok(sample_image(None, None)),
        };
        let written = convert_file(&ok, Path::new("in.heic"), &out, 92).expect("convert");
        assert_eq!(written, fs::metadata(&out).expect("stat").len());
        let has_tmp = |p: &Path| {
            fs::read_dir(p)
                .expect("ls")
                .flatten()
                .any(|e| e.file_name().to_string_lossy().ends_with(".tmp"))
        };
        assert!(!has_tmp(&dir.path().join("Day1")));
        let err_dec = FakeDecoder {
            result: Err("bad heic".into()),
        };
        assert!(
            convert_file(&err_dec, Path::new("b.heic"), &dir.path().join("b.jpg"), 92).is_err()
        );
        assert!(convert_file(&ok, Path::new("in.heic"), &dir.path().join("Day1"), 92).is_err());
        assert!(!has_tmp(dir.path()));
    }
}
