import { describe, expect, it, loadWasm, wasmUtil } from '../test-utils'

describe('stdin', function () {
  it('stdin', async function () {
    const hasWindow = typeof window !== 'undefined'
    const promptTarget = hasWindow ? window : { prompt: () => 'Hello, stdin!' }
    const prompt = promptTarget.prompt
    promptTarget.prompt = () => 'Hello, stdin!'
    if (!hasWindow) globalThis.window = promptTarget
    try {
      const wasi = new wasmUtil.WASI({
        returnOnExit: true
      })
      const { instance } = await loadWasm('/test/stdin/stdin.wasm', wasi.getImportObject())

      expect(wasi.start(instance)).toBe(0)
    } finally {
      promptTarget.prompt = prompt
      if (!hasWindow) delete globalThis.window
    }
  })
})
