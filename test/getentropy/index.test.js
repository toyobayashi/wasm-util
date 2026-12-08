import { describe, it, loadWasm, wasmUtil } from '../test-utils'

describe('getentropy', function () {
  it('getentropy', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true
    })
    const { instance } = await loadWasm('/test/getentropy/getentropy.wasm', wasi.getImportObject())

    wasi.start(instance)
  })
})
