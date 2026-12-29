#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PREFIX="${MACOS_DEPS_PREFIX:-$ROOT/src-tauri/macos-deps}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

LIBDE265_VER="1.1.3"
LIBDE265_SHA="554228bd17788c99a7e63b37ab5634722190e6e2bf60c1dcb01cef328e133905"
LIBHEIF_VER="1.23.7"
LIBHEIF_SHA="f7483e818503ea6224c8863e4a56ac02c7089021a98472c811c12aa19faf2475"

JOBS="$(sysctl -n hw.ncpu)"
COMMON=(-DCMAKE_BUILD_TYPE=Release -DCMAKE_OSX_ARCHITECTURES=arm64 -DCMAKE_OSX_DEPLOYMENT_TARGET=12.0 -DCMAKE_INSTALL_PREFIX="$PREFIX" -DCMAKE_INSTALL_LIBDIR=lib -DCMAKE_INSTALL_NAME_DIR=@rpath -DBUILD_SHARED_LIBS=ON)

fetch() {
  local url="$1" sha="$2" out="$3"
  curl -fsSL "$url" -o "$out"
  printf '%s  %s\n' "$sha" "$out" | shasum -a 256 -c -
}

rm -rf "$PREFIX" && mkdir -p "$PREFIX"
fetch "https://github.com/strukturag/libde265/releases/download/v${LIBDE265_VER}/libde265-${LIBDE265_VER}.tar.gz" "$LIBDE265_SHA" "$WORK/libde265.tar.gz"
fetch "https://github.com/strukturag/libheif/releases/download/v${LIBHEIF_VER}/libheif-${LIBHEIF_VER}.tar.gz" "$LIBHEIF_SHA" "$WORK/libheif.tar.gz"
tar -xzf "$WORK/libde265.tar.gz" -C "$WORK"
tar -xzf "$WORK/libheif.tar.gz" -C "$WORK"

env PKG_CONFIG_LIBDIR="" PKG_CONFIG_PATH="" \
  cmake -S "$WORK/libde265-${LIBDE265_VER}" -B "$WORK/b-de265" "${COMMON[@]}" \
  -DCMAKE_IGNORE_PREFIX_PATH="/opt/homebrew;/usr/local" \
  -DENABLE_SDL=OFF -DENABLE_DECODER=ON -DENABLE_ENCODER=OFF \
  -DENABLE_SHERLOCK265=OFF -DWITH_FUZZERS=OFF
cmake --build "$WORK/b-de265" --parallel "$JOBS"
cmake --install "$WORK/b-de265"

env PKG_CONFIG_LIBDIR="$PREFIX/lib/pkgconfig" PKG_CONFIG_PATH="" \
  cmake -S "$WORK/libheif-${LIBHEIF_VER}" -B "$WORK/b-heif" "${COMMON[@]}" \
  -DCMAKE_PREFIX_PATH="$PREFIX" -DCMAKE_IGNORE_PREFIX_PATH="/opt/homebrew;/usr/local" \
  -DENABLE_PLUGIN_LOADING=OFF -DWITH_LIBDE265=ON -DWITH_LIBDE265_PLUGIN=OFF \
  -DWITH_X265=OFF -DWITH_X264=OFF -DWITH_OpenH264_DECODER=OFF \
  -DWITH_AOM_DECODER=OFF -DWITH_AOM_ENCODER=OFF -DWITH_DAV1D=OFF \
  -DWITH_SvtEnc=OFF -DWITH_RAV1E=OFF -DWITH_KVAZAAR=OFF \
  -DWITH_UVG266=OFF -DWITH_VVDEC=OFF -DWITH_VVENC=OFF -DWITH_FFMPEG_DECODER=OFF \
  -DWITH_JPEG_DECODER=OFF -DWITH_JPEG_ENCODER=OFF \
  -DWITH_OpenJPEG_DECODER=OFF -DWITH_OpenJPEG_ENCODER=OFF -DWITH_OPENJPH_ENCODER=OFF \
  -DWITH_LIBSHARPYUV=OFF -DWITH_GDK_PIXBUF=OFF \
  -DWITH_EXAMPLES=OFF -DWITH_EXAMPLE_HEIF_THUMB=OFF -DWITH_EXAMPLE_HEIF_VIEW=OFF \
  -DBUILD_TESTING=OFF -DBUILD_DOCUMENTATION=OFF
cmake --build "$WORK/b-heif" --parallel "$JOBS"
cmake --install "$WORK/b-heif"

echo "Built minimal LGPL-only ARM64 libraries in $PREFIX"
otool -L "$PREFIX"/lib/libheif.*.dylib "$PREFIX"/lib/libde265.*.dylib
