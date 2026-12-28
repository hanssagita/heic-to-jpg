//! Core domain module reserved for the offline HEIC-to-JPG conversion engine.
//!
//! Keep this module free of Tauri runtime dependencies so conversion logic
//! (such as the planned `HeicDecoder` trait, `libheif-rs` dynamic wrapper,
//! JPEG encoding, EXIF preservation, and capped `rayon` batch execution)
//! can be unit-tested quickly with `cargo test`.

pub mod batch;
pub mod decoder;
pub mod encoder;
pub mod exif;
pub mod libheif_decoder;
pub mod paths;
pub mod scanner;
