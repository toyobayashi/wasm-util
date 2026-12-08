import { describe, expect, it, wasmUtil } from '../test-utils'

describe('asyncify', function () {
  it('sleep 200ms', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true
    })

    const asyncify = new wasmUtil.Asyncify()

    const imports = {
      env: {
        async_sleep: asyncify.wrapImportFunction(function (ms) {
          return new Promise((resolve) => {
            setTimeout(resolve, ms)
          })
        })
      },
      ...wasi.getImportObject()
    }
    const bytes = await (await fetch('/test/asyncify/asyncify.wasm')).arrayBuffer()
    const { instance } = await WebAssembly.instantiate(bytes, imports)
    const asyncifedInstance = asyncify.init(instance.exports.memory, instance, {
      wrapExports: ['_start']
    })

    const p = wasi.start(asyncifedInstance)
    expect(typeof p.then).toBe('function')
    const now = Date.now()
    expect(await p).toBe(0)
    expect(Date.now() - now).toBeGreaterThanOrEqual(200)
  })
})
