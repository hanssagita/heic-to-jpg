const EXIF_PREFIX: &[u8] = b"Exif\0\0";
const TAG_ORIENTATION: u16 = 0x0112;
const TYPE_SHORT: u16 = 3;

fn is_tiff_magic(bytes: &[u8]) -> bool {
    bytes.starts_with(b"II\x2A\x00") || bytes.starts_with(b"MM\x00\x2A")
}

fn extract_tiff_slice(raw: &[u8]) -> Option<&[u8]> {
    if is_tiff_magic(raw) {
        return Some(raw);
    }
    if let Some(stripped) = raw.strip_prefix(EXIF_PREFIX).filter(|b| is_tiff_magic(b)) {
        return Some(stripped);
    }
    let head = raw.get(0..4)?;
    let offset = u32::from_be_bytes([head[0], head[1], head[2], head[3]]) as usize;
    let rest = raw.get(4usize.checked_add(offset)?..)?;
    if is_tiff_magic(rest) {
        return Some(rest);
    }
    rest.strip_prefix(EXIF_PREFIX).filter(|b| is_tiff_magic(b))
}

fn read_u16(buf: &[u8], offset: usize, le: bool) -> Option<u16> {
    let b = buf.get(offset..offset.checked_add(2)?)?;
    Some(if le {
        u16::from_le_bytes([b[0], b[1]])
    } else {
        u16::from_be_bytes([b[0], b[1]])
    })
}

fn read_u32(buf: &[u8], offset: usize, le: bool) -> Option<u32> {
    let b = buf.get(offset..offset.checked_add(4)?)?;
    Some(if le {
        u32::from_le_bytes([b[0], b[1], b[2], b[3]])
    } else {
        u32::from_be_bytes([b[0], b[1], b[2], b[3]])
    })
}

/// Strips HEIF/`Exif\0\0` headers to pure TIFF bytes and resets IFD0 Orientation (`0x0112`) to `1`.
pub fn normalize_exif_orientation(raw: &[u8]) -> Option<Vec<u8>> {
    let tiff = extract_tiff_slice(raw)?;
    if tiff.len() < 8 {
        return None;
    }
    let mut out = tiff.to_vec();
    let le = out.starts_with(b"II");
    let ifd0 = read_u32(&out, 4, le)? as usize;
    let Some(count) = read_u16(&out, ifd0, le) else {
        return Some(out);
    };
    for i in 0..usize::from(count) {
        let Some(entry) = ifd0
            .checked_add(2)
            .and_then(|base| base.checked_add(i.checked_mul(12)?))
        else {
            break;
        };
        let Some(end) = entry.checked_add(12) else {
            break;
        };
        if end > out.len() {
            break;
        }
        let Some(tag) = read_u16(&out, entry, le) else {
            break;
        };
        let Some(ty) = read_u16(&out, entry + 2, le) else {
            break;
        };
        let Some(val_count) = read_u32(&out, entry + 4, le) else {
            break;
        };
        if tag == TAG_ORIENTATION && ty == TYPE_SHORT && val_count == 1 {
            let one = if le {
                1u16.to_le_bytes()
            } else {
                1u16.to_be_bytes()
            };
            out[entry + 8] = one[0];
            out[entry + 9] = one[1];
            out[entry + 10] = 0;
            out[entry + 11] = 0;
        }
    }
    Some(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn build_tiff(le: bool, orientation: Option<u16>) -> Vec<u8> {
        let mut buf = Vec::new();
        buf.extend_from_slice(if le { b"II\x2A\x00" } else { b"MM\x00\x2A" });
        let put16 = |b: &mut Vec<u8>, v: u16| {
            b.extend_from_slice(&if le { v.to_le_bytes() } else { v.to_be_bytes() });
        };
        let put32 = |b: &mut Vec<u8>, v: u32| {
            b.extend_from_slice(&if le { v.to_le_bytes() } else { v.to_be_bytes() });
        };
        put32(&mut buf, 8);
        put16(&mut buf, if orientation.is_some() { 2 } else { 1 });
        put16(&mut buf, 0x0132);
        put16(&mut buf, 2);
        put32(&mut buf, 1);
        buf.extend_from_slice(b"A\0\0\0");
        if let Some(o) = orientation {
            put16(&mut buf, TAG_ORIENTATION);
            put16(&mut buf, TYPE_SHORT);
            put32(&mut buf, 1);
            put16(&mut buf, o);
            put16(&mut buf, 0);
        }
        put32(&mut buf, 0);
        buf
    }

    #[test]
    fn normalizes_be_heif_and_le_exif_prefixed_orientation_to_1() {
        let mut heif = 6u32.to_be_bytes().to_vec();
        heif.extend_from_slice(EXIF_PREFIX);
        heif.extend_from_slice(&build_tiff(false, Some(6)));
        assert_eq!(
            normalize_exif_orientation(&heif),
            Some(build_tiff(false, Some(1)))
        );

        let mut le = EXIF_PREFIX.to_vec();
        le.extend_from_slice(&build_tiff(true, Some(8)));
        assert_eq!(
            normalize_exif_orientation(&le),
            Some(build_tiff(true, Some(1)))
        );
    }

    #[test]
    fn preserves_tiff_without_orientation_and_drops_corrupt() {
        let clean = build_tiff(false, None);
        assert_eq!(normalize_exif_orientation(&clean), Some(clean));
        assert_eq!(normalize_exif_orientation(&[]), None);
        assert_eq!(normalize_exif_orientation(b"garbage"), None);
        assert_eq!(normalize_exif_orientation(&[0x00, 0x00, 0x00, 0xFF]), None);
    }
}
