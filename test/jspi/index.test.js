import { describe, expect, it, readWasm, supportsJSPI, wasmUtil } from '../test-utils'

describe('jspi', function () {
  it.skipIf(!supportsJSPI)('sleep 200ms', async function () {
    const wasi = new wasmUtil.WASI({
      returnOnExit: true
    })

    const imports = {
      env: {
        async_sleep: wasmUtil.wrapAsyncImport(function (ms) {
          return new Promise((resolve) => {
            setTimeout(resolve, ms)
          })
        })
      },
      ...wasi.getImportObject()
    }
    const bytes = await readWasm('/test/jspi/jspi.wasm')
    const { instance } = await WebAssembly.instantiate(bytes, imports)
    const promisifiedInstance = Object.create(WebAssembly.Instance.prototype)
    Object.defineProperty(promisifiedInstance, 'exports', { value: wasmUtil.wrapExports(instance.exports, ['_start']) })
    const p = wasi.start(promisifiedInstance)
    const now = Date.now()
    expect(await p).toBe(0)
    expect(Date.now() - now).toBeGreaterThanOrEqual(200)
  })
})
