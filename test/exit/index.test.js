import { describe, expect, it, loadWasm, wasmUtil } from '../test-utils'

describe('exit', function () {
  it('exit failure', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true
    })
    const { instance } = await loadWasm('/test/exit/exit_failure.wasm', wasi.getImportObject())

    const code = wasi.start(instance)
    expect(code).toBe(1)
  })

  it('exit success', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true
    })
    const { instance } = await loadWasm('/test/exit/exit_success.wasm', wasi.getImportObject())

    const code = wasi.start(instance)
    expect(code).toBe(0)
  })
})
