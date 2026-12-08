import { describe, it, loadWasm, wasmUtil } from '../test-utils'

describe('clock', function () {
  it('clock', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true
    })
    const { instance } = await loadWasm('/test/clock/clock.wasm', wasi.getImportObject())

    wasi.start(instance)
  })
})
