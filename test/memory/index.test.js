import { describe, expect, it, wasmUtil } from '../test-utils'

describe('memory', function () {
  it('import memory', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true
    })

    const memory = new WebAssembly.Memory({ initial: 256 })

    wasmUtil.extendMemory(memory)
    expect(memory).toBeInstanceOf(wasmUtil.Memory)
    expect(memory).toBeInstanceOf(WebAssembly.Memory)
    const { HEAP32, view } = memory

    const { instance } = await wasmUtil.load('/test/memory/memory_import.wasm', {
      env: {
        memory,
        js_log (ptr, size) {
          ptr = Number(ptr)
          size = Number(size)
          expect(ptr).not.toBe(0)
          expect(size).toBe(4)
          expect(HEAP32[ptr >> 2]).toBe(233)
          expect(view.getInt32(ptr, true)).toBe(233)
        }
      },
      ...wasi.getImportObject()
    })

    const exportsProxy = new Proxy(instance.exports, {
      get (target, p, receiver) {
        if (p === 'memory') return memory
        return Reflect.get(target, p, receiver)
      }
    })

    const instanceProxy = new Proxy(instance, {
      get (target, p, receiver) {
        if (p === 'exports') return exportsProxy
        return Reflect.get(target, p, receiver)
      }
    })

    wasi.start(instanceProxy)
  })

  it('export memory', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true
    })

    const { instance } = await wasmUtil.load('/test/memory/memory_export.wasm', {
      env: {
        js_log (ptr, size) {
          ptr = Number(ptr)
          size = Number(size)
          expect(ptr).not.toBe(0)
          expect(size).toBe(4)
          expect(HEAP32[ptr >> 2]).toBe(233)
          expect(view.getInt32(ptr, true)).toBe(233)
        }
      },
      ...wasi.getImportObject()
    })

    const memory = instance.exports.memory

    wasmUtil.extendMemory(memory)
    expect(memory).toBeInstanceOf(wasmUtil.Memory)
    expect(memory).toBeInstanceOf(WebAssembly.Memory)
    const { HEAP32, view } = memory

    wasi.start(instance)
  })
})
