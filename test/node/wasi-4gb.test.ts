import { describe, expect, it, vi } from 'vitest'
import * as memfs from 'memfs-browser'
import { WASI } from '../../src/wasi'
import { IFs } from '../../src/wasi/fs'

describe('WASI wasm32 addresses', () => {
  it('preserves non-memory arguments passed by JS callers', () => {
    const wasi = new WASI()
    const exit = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never)
    try {
      wasi.wasiImport.proc_exit(-1)
      expect(exit).toHaveBeenCalledWith(-1)
    } finally {
      exit.mockRestore()
    }
  })

  it('handles pointers and iovec buffers above 2 GiB', () => {
    const memory = new WebAssembly.Memory({ initial: 32769, maximum: 32769 })
    const view = new DataView(memory.buffer)
    const bytes = new Uint8Array(memory.buffer)
    const high = 0x80000000
    const volume = memfs.Volume.fromJSON({ '/': null })
    const output: string[] = []
    const wasi = new WASI({
      preopens: { '/guest': '/' },
      fs: memfs.createFsFromVolume(volume) as unknown as IFs,
      print: text => output.push(text)
    })
    wasi.initialize({ exports: { memory } } as unknown as WebAssembly.Instance)
    const imports = wasi.wasiImport

    expect(imports.fd_prestat_dir_name(3, high | 0, 6)).toBe(0)
    expect(new TextDecoder().decode(bytes.subarray(high, high + 6))).toBe('/guest')
    bytes.fill(0, high, high + 6)
    expect(imports.fd_prestat_dir_name(3, BigInt(high | 0), 6n)).toBe(0)
    expect(new TextDecoder().decode(bytes.subarray(high, high + 6))).toBe('/guest')

    bytes.set(new TextEncoder().encode('hello\n'), high + 32)
    view.setUint32(high + 16, high + 32, true)
    view.setUint32(high + 20, 6, true)
    expect(imports.fd_write(1, (high + 16) | 0, 1, (high + 24) | 0)).toBe(0)
    expect(view.getUint32(high + 24, true)).toBe(6)
    expect(output).toEqual(['hello'])
  })
})
