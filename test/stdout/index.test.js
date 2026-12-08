import { describe, expect, it, loadWasm, wasmUtil } from '../test-utils'

describe('stdout', function () {
  it('stdout', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true
    })
    const { instance } = await loadWasm('/test/stdout/stdout.wasm', wasi.getImportObject())

    expect(wasi.start(instance)).toBe(0)
  })

  it('stderr', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true
    })
    const { instance } = await loadWasm('/test/stdout/stderr.wasm', wasi.getImportObject())

    expect(wasi.start(instance)).toBe(0)
  })
})
