import { describe, it, loadWasm, wasmUtil } from '../test-utils'

describe('getenv', function () {
  it('getenv', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true,
      env: {
        PRESENT: '1'
      }
    })
    const { instance } = await loadWasm('/test/getenv/getenv.wasm', wasi.getImportObject())

    wasi.start(instance)
  })
})
