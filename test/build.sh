#!/bin/bash

set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

if [[ -z "${WASI_SDK_PATH:-}" ]]; then
  echo "WASI_SDK_PATH must point to a wasi-sdk installation" >&2
  exit 1
fi

WASI_SDK_PATH="$(cd -- "$WASI_SDK_PATH" && pwd)"
CMAKE_DIR="$WASI_SDK_PATH/share/cmake"

if [[ -f "$CMAKE_DIR/wasi-sdk-p1.cmake" ]]; then
  P1_TOOLCHAIN="$CMAKE_DIR/wasi-sdk-p1.cmake"
elif [[ -f "$CMAKE_DIR/wasi-sdk.cmake" ]]; then
  P1_TOOLCHAIN="$CMAKE_DIR/wasi-sdk.cmake"
else
  echo "Could not find a Preview 1 CMake toolchain in $CMAKE_DIR" >&2
  exit 1
fi

if [[ -f "$WASI_SDK_PATH/share/wasi-sysroot/lib/wasm32-wasi-threads/crt1.o" ]]; then
  if [[ ! -f "$CMAKE_DIR/wasi-sdk-pthread.cmake" ]]; then
    echo "Could not find the wasi-threads CMake toolchain: $CMAKE_DIR/wasi-sdk-pthread.cmake" >&2
    exit 1
  fi
  THREAD_TOOLCHAIN="$CMAKE_DIR/wasi-sdk-pthread.cmake"
elif [[ -f "$WASI_SDK_PATH/share/wasi-sysroot/lib/wasm32-wasip1-threads/crt1.o" ]]; then
  THREAD_TOOLCHAIN="$SCRIPT_DIR/build/wasi-threads-toolchain.cmake"
  mkdir -p "$(dirname -- "$THREAD_TOOLCHAIN")"
  cat > "$THREAD_TOOLCHAIN" <<EOF
include("$P1_TOOLCHAIN")
set(CMAKE_C_COMPILER_TARGET wasm32-wasip1-threads)
set(CMAKE_CXX_COMPILER_TARGET wasm32-wasip1-threads)
set(CMAKE_ASM_COMPILER_TARGET wasm32-wasip1-threads)
set(CMAKE_C_FLAGS "\${CMAKE_C_FLAGS} -pthread")
set(CMAKE_CXX_FLAGS "\${CMAKE_CXX_FLAGS} -pthread")
set(CMAKE_EXE_LINKER_FLAGS "\${CMAKE_EXE_LINKER_FLAGS} -Wl,--import-memory -Wl,--export-memory")
EOF
else
  echo "Could not find a wasi-threads sysroot in $WASI_SDK_PATH/share/wasi-sysroot/lib" >&2
  exit 1
fi

NINJA="$(command -v ninja || true)"
if [[ -z "$NINJA" ]]; then
  echo "ninja is required to build the WASI tests" >&2
  exit 1
fi

build () {
  local name="$1"
  local toolchain="$2"
  local build_dir="$SCRIPT_DIR/build/$name"

  cmake -E remove_directory "$build_dir"
  cmake -S "$SCRIPT_DIR" -B "$build_dir" -G Ninja \
        -DCMAKE_MAKE_PROGRAM="$NINJA" \
        -DCMAKE_TOOLCHAIN_FILE="$toolchain" \
        -DWASI_SDK_PREFIX="$WASI_SDK_PATH" \
        -DCMAKE_VERBOSE_MAKEFILE=ON \
        -DCMAKE_BUILD_TYPE=Debug

  cmake --build "$build_dir"
}

build "wasi-threads" "$THREAD_TOOLCHAIN"
build "wasi-p1" "$P1_TOOLCHAIN"
