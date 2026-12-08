import { describe, expect, it } from 'vitest'
import { extendMemory, load, Memory } from '../../src/index'

describe('browser package', () => {
  it('runs in a browser with WebAssembly support', () => {
    expect(window).toBeDefined()
    expect(WebAssembly).toBeDefined()
  })

  it('extends WebAssembly memory with fresh typed array views', () => {
    const memory = extendMemory(new WebAssembly.Memory({ initial: 1 }))

    expect(memory).toBeInstanceOf(Memory)
    expect(memory).toBeInstanceOf(WebAssembly.Memory)
    expect(memory.HEAPU8).toHaveLength(65536)

    memory.grow(1)
    expect(memory.HEAPU8).toHaveLength(131072)
  })

  it('instantiates an in-memory wasm module', async () => {
    const wasm = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00])
    const { instance } = await load(wasm)

    expect(instance).toBeInstanceOf(WebAssembly.Instance)
  })
})
