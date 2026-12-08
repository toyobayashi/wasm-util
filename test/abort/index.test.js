import { describe, expectThrow, it, loadWasm, wasmUtil } from '../test-utils'

describe('abort', function () {
  it('should throw RuntimeError', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true
    })
    const { instance } = await loadWasm('/test/abort/abort.wasm', wasi.getImportObject())

    expectThrow(() => {
      wasi.start(instance)
    }, WebAssembly.RuntimeError, /unreachable/)
  })
})
