import { describe, expect, it, wasmUtil } from '../test-utils'

describe('stdout', function () {
  it('stdout', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true
    })
    const { instance } = await wasmUtil.load('/test/stdout/stdout.wasm', wasi.getImportObject())

    expect(wasi.start(instance)).toBe(0)
  })

  it('stderr', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true
    })
    const { instance } = await wasmUtil.load('/test/stdout/stderr.wasm', wasi.getImportObject())

    expect(wasi.start(instance)).toBe(0)
  })
})
