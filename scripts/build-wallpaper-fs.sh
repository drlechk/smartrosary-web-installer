#!/bin/sh
# Run from the installer root with emscripten and an upstream littlefs 2.11 checkout.
set -eu
src=${1:?Pass the littlefs source directory}
emcc -Oz -I"$src" scripts/wallpaper-fs.c "$src/lfs.c" "$src/lfs_util.c" \
  -DLFS_NO_DEBUG -DLFS_NO_WARN -DLFS_NO_ERROR -DLFS_NO_ASSERT \
  -sSTANDALONE_WASM -sEXPORTED_FUNCTIONS=_prepare,_buffer,_filename,_append,_finish,_audio_image,_mount_audio,_remove_file,_remaining \
  --no-entry -o vendor/littlefs/wallpaper.wasm
