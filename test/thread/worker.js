import { WASI } from '../../src/index.ts'

const wasmUtil = { WASI }
globalThis.wasmUtil = wasmUtil

async function instantiate (wasmMemory, request, tid, arg) {
  const wasi = new wasmUtil.WASI({ returnOnExit: true })
  const buffer = await (await (fetch(request))).arrayBuffer()
  let { instance } = await WebAssembly.instantiate(buffer, {
    ...wasi.getImportObject(),
    env: {
      memory: wasmMemory,
    },
    wasi: {
      'thread-spawn': function (startArg) {
        const threadIdBuffer = new SharedArrayBuffer(4)
        const id = new Int32Array(threadIdBuffer)
        Atomics.store(id, 0, -1)
        postMessage({ cmd: 'thread-spawn', startArg, threadId: id })
        Atomics.wait(id, 0, -1)
        const tid = Atomics.load(id, 0)
        return tid
      }
    }
  })

  const noop = () => {}
  const exportsProxy = new Proxy({}, {
    get (t, p, r) {
      if (p === 'memory') {
        return wasmMemory
      }
      if (p === '_initialize') {
        return noop
      }
      return Reflect.get(instance.exports, p, r)
    }
  })
  const instanceProxy = new Proxy(instance, {
    get (target, p, receiver) {
      if (p === 'exports') {
        return exportsProxy
      }
      return Reflect.get(target, p, receiver)
    }
  })

  wasi.initialize(instanceProxy)
  postMessage({ cmd: 'loaded', success: true })
  instance.exports.wasi_thread_start(tid, arg)
}

self.onmessage = function (e) {
  if (e.data.cmd === 'load') {
    instantiate(e.data.wasmMemory, e.data.request, e.data.tid, e.data.arg).catch(err => {
      postMessage({ cmd: 'loaded', success: false, message: err.message, stack: err.stack })
    })
  }
}
