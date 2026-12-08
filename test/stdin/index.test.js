import { describe, expect, it, wasmUtil } from '../test-utils'

describe('stdin', function () {
  it('stdin', async function () {
    const prompt = window.prompt
    window.prompt = () => 'Hello, stdin!'
    try {
      const wasi = new wasmUtil.WASI({
        returnOnExit: true
      })
      const { instance } = await wasmUtil.load('/test/stdin/stdin.wasm', wasi.getImportObject())

      expect(wasi.start(instance)).toBe(0)
    } finally {
      window.prompt = prompt
    }
  })
})
