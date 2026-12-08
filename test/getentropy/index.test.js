import { describe, it, wasmUtil } from '../test-utils'

describe('getentropy', function () {
  it('getentropy', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true
    })
    const { instance } = await wasmUtil.load('/test/getentropy/getentropy.wasm', wasi.getImportObject())

    wasi.start(instance)
  })
})
