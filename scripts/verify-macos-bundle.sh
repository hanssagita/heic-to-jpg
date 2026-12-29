#!/usr/bin/env bash
set -euo pipefail

INPUT="${1:-}"
[[ -n "$INPUT" && ( -d "$INPUT" || -f "$INPUT" ) ]] || { echo "Usage: $0 <path-to-.app-or-.dmg>" >&2; exit 2; }

MNT=""
cleanup() {
  if [[ -n "$MNT" ]]; then
    hdiutil detach "$MNT" -quiet >/dev/null 2>&1 || hdiutil detach "$MNT" -force -quiet >/dev/null 2>&1 || true
    rmdir "$MNT" >/dev/null 2>&1 || true
  fi
}
trap cleanup EXIT

if [[ -f "$INPUT" && "$INPUT" == *.dmg ]]; then
  MNT="$(mktemp -d)"
  hdiutil attach -nobrowse -readonly -mountpoint "$MNT" "$INPUT" >/dev/null
  APP="$MNT/HEIC to JPG.app"
else
  APP="$INPUT"
fi

BIN="$APP/Contents/MacOS/heic-to-jpg"
FW="$APP/Contents/Frameworks"
LIC="$APP/Contents/Resources/LICENSES.md"

[[ -f "$BIN" ]] || { echo "FAIL: missing binary $BIN" >&2; exit 1; }
[[ -f "$LIC" ]] || { echo "FAIL: missing $LIC" >&2; exit 1; }
[[ -d "$FW" ]] || { echo "FAIL: missing $FW" >&2; exit 1; }

fail_bad_deps() {
  local target="$1" deps
  deps="$(otool -L "$target" | tail -n +2 | awk '{print $1}')"
  echo "--- $target ---"
  echo "$deps"
  while IFS= read -r dep; do
    [[ -z "$dep" ]] && continue
    if [[ "$dep" =~ (x265|aom|sharpyuv|x264|dav1d|rav1e|SvtAv1|/opt/homebrew|/usr/local) ]]; then
      echo "FAIL: forbidden dependency '$dep' in $target" >&2
      exit 1
    fi
    if [[ "$dep" != @rpath/* && "$dep" != /usr/lib/* && "$dep" != /System/Library/* ]]; then
      echo "FAIL: non-portable dependency '$dep' in $target" >&2
      exit 1
    fi
  done <<< "$deps"
}

rpaths="$(otool -l "$BIN" | awk '/cmd LC_RPATH/{f=1; next} f && $1=="path"{print $2; f=0}')"
grep -Fx "@executable_path/../Frameworks" <<< "$rpaths" >/dev/null || { echo "FAIL: missing LC_RPATH in $BIN" >&2; exit 1; }
[[ "$(lipo -archs "$BIN")" == "arm64" ]] || { echo "FAIL: expected arm64 binary" >&2; exit 1; }
fail_bad_deps "$BIN"
bin_deps="$(otool -L "$BIN")"
grep "@rpath/libheif" <<< "$bin_deps" >/dev/null || { echo "FAIL: missing @rpath/libheif in $BIN" >&2; exit 1; }

for name in libheif.1.dylib libde265.0.dylib; do
  dylib="$FW/$name"
  [[ -f "$dylib" && ! -L "$dylib" ]] || { echo "FAIL: missing regular file $dylib" >&2; exit 1; }
  [[ "$(lipo -archs "$dylib")" == "arm64" ]] || { echo "FAIL: $dylib is not arm64" >&2; exit 1; }
  fail_bad_deps "$dylib"
done

codesign --verify --deep --strict --verbose=2 "$APP"
sig="$(codesign -dv "$APP" 2>&1)"
grep "Signature=adhoc" <<< "$sig" >/dev/null || { echo "FAIL: expected ad-hoc signature" >&2; exit 1; }
grep -E "flags=.*runtime" <<< "$sig" >/dev/null && { echo "FAIL: ad-hoc build must not enable hardened runtime (blocks @rpath dylibs)" >&2; exit 1; }
echo "PASS: verified ARM64 LGPL-only ad-hoc signed bundle: $INPUT"
