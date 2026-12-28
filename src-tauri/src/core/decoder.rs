use std::path::Path;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct DecodedImage {
    pub width: u32,
    pub height: u32,
    /// Interleaved 8-bit RGB bytes (`width * height * 3`).
    pub rgb: Vec<u8>,
    /// Raw EXIF bytes from container (TIFF, `Exif\0\0`+TIFF, or HEIF 4-byte-offset+TIFF).
    pub exif: Option<Vec<u8>>,
    /// Raw ICC color profile bytes (e.g., iPhone Display P3).
    pub icc_profile: Option<Vec<u8>>,
}

pub trait HeicDecoder: Send + Sync {
    fn decode(&self, path: &Path) -> Result<DecodedImage, String>;
}

#[cfg(test)]
pub struct FakeDecoder {
    pub result: Result<DecodedImage, String>,
}

#[cfg(test)]
impl HeicDecoder for FakeDecoder {
    fn decode(&self, _path: &Path) -> Result<DecodedImage, String> {
        self.result.clone()
    }
}
