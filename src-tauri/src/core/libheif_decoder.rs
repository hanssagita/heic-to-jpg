use std::fs;
use std::path::Path;

use libheif_rs::{ColorSpace, HeifContext, LibHeif, RgbChroma};

use crate::core::decoder::{DecodedImage, HeicDecoder};

/// Unpacks an interleaved 8-bit RGB plane into tightly packed `width * height * 3` bytes.
fn unpack_interleaved_rgb(
    width: u32,
    height: u32,
    stride: usize,
    data: &[u8],
) -> Result<Vec<u8>, String> {
    if width == 0 || height == 0 {
        return Err("Decoded photo has zero dimensions".to_string());
    }
    let w = usize::try_from(width).map_err(|_| "Photo width overflow".to_string())?;
    let h = usize::try_from(height).map_err(|_| "Photo height overflow".to_string())?;
    let row_bytes = w
        .checked_mul(3)
        .ok_or_else(|| "Photo row size overflow".to_string())?;
    if stride < row_bytes {
        return Err("Decoded photo row stride is invalid".to_string());
    }
    let required = stride
        .checked_mul(h - 1)
        .and_then(|n| n.checked_add(row_bytes))
        .ok_or_else(|| "Decoded photo buffer size overflow".to_string())?;
    if data.len() < required {
        return Err("Decoded photo buffer is truncated".to_string());
    }
    let mut rgb = Vec::with_capacity(
        row_bytes
            .checked_mul(h)
            .ok_or_else(|| "Photo buffer size overflow".to_string())?,
    );
    for y in 0..h {
        let start = y * stride;
        rgb.extend_from_slice(&data[start..start + row_bytes]);
    }
    Ok(rgb)
}

pub struct LibHeifDecoder {
    lib: LibHeif,
}

impl LibHeifDecoder {
    pub fn new() -> Result<Self, String> {
        let lib = LibHeif::new_checked()
            .map_err(|e| format!("Could not initialize HEIC decoder: {e}"))?;
        Ok(Self { lib })
    }
}

impl HeicDecoder for LibHeifDecoder {
    fn decode(&self, path: &Path) -> Result<DecodedImage, String> {
        let bytes =
            fs::read(path).map_err(|e| format!("Could not read {}: {e}", path.display()))?;
        let ctx = HeifContext::read_from_bytes(&bytes)
            .map_err(|e| format!("Could not read this photo. The file may be damaged ({e})."))?;
        let handle = ctx
            .primary_image_handle()
            .map_err(|e| format!("Could not open primary photo ({e})."))?;

        let mut exif_ids = [0; 1];
        let exif = if handle.metadata_block_ids(&mut exif_ids, b"Exif") > 0 {
            handle.metadata(exif_ids[0]).ok()
        } else {
            None
        };
        let icc_profile = handle
            .color_profile_raw()
            .map(|p| p.data)
            .filter(|d| !d.is_empty());

        let image = self
            .lib
            .decode(&handle, ColorSpace::Rgb(RgbChroma::Rgb), None)
            .map_err(|e| format!("Could not decode photo ({e})."))?;
        let plane = image
            .planes()
            .interleaved
            .ok_or_else(|| "Decoded photo is missing RGB pixel data.".to_string())?;
        let rgb = unpack_interleaved_rgb(plane.width, plane.height, plane.stride, plane.data)?;
        Ok(DecodedImage {
            width: plane.width,
            height: plane.height,
            rgb,
            exif,
            icc_profile,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::core::encoder::convert_file;
    use tempfile::tempdir;

    #[test]
    fn stride_unpack_strips_row_padding() {
        // 2x2 RGB with 2 padding bytes per row (stride = 8).
        let padded = [1, 2, 3, 4, 5, 6, 99, 99, 7, 8, 9, 10, 11, 12];
        assert_eq!(
            unpack_interleaved_rgb(2, 2, 8, &padded).expect("unpack"),
            vec![1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        );
        assert!(unpack_interleaved_rgb(2, 2, 8, &padded[..10]).is_err());
        assert!(unpack_interleaved_rgb(0, 2, 6, &[]).is_err());
    }

    #[test]
    fn decodes_real_heic_fixture_and_converts_to_valid_jpeg() {
        let fixture = Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/sample.heic");
        let decoder = LibHeifDecoder::new().expect("init libheif");
        let decoded = decoder.decode(&fixture).expect("decode fixture");
        assert_eq!((decoded.width, decoded.height), (17, 13));
        assert_eq!(decoded.rgb.len(), 17 * 13 * 3);

        let dir = tempdir().expect("tempdir");
        let out = dir.path().join("sample.jpg");
        let written = convert_file(&decoder, &fixture, &out, 92).expect("convert");
        let bytes = fs::read(&out).expect("read jpg");
        assert!(written > 0 && bytes.starts_with(&[0xFF, 0xD8]));
    }

    #[test]
    fn rejects_corrupt_and_missing_files() {
        let dir = tempdir().expect("tempdir");
        let bad = dir.path().join("bad.heic");
        fs::write(&bad, b"not-a-heic-file").expect("write");
        let decoder = LibHeifDecoder::new().expect("init libheif");
        assert!(decoder.decode(&bad).is_err());
        assert!(decoder.decode(&dir.path().join("missing.heic")).is_err());
    }
}
