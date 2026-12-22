import { describe, expect, it } from 'vitest'
import * as memfs from 'memfs-browser'
import { Asyncify } from '../../src/asyncify'
import { createAsyncWASI, WASI } from '../../src/wasi'
import { IFs } from '../../src/wasi/fs'

const BUFFER = 1024
const BUFFER_LENGTH = 1024
const BUFFER_USED = 16
const PREOPEN = 3
const SYMBOLIC_LINK = 7

function createFs () {
  const volume = memfs.Volume.fromJSON({ '/dir/file': '', '/target/file': '' })
  volume.symlinkSync('/missing', '/dir/dangling')
  volume.symlinkSync('/target', '/dir/link')
  return memfs.createFsFromVolume(volume)
}

function readEntries (memory: WebAssembly.Memory) {
  const view = new DataView(memory.buffer)
  const end = BUFFER + view.getUint32(BUFFER_USED, true)
  const entries: Record<string, { ino: bigint; type: number }> = {}
  for (let offset = BUFFER; offset < end;) {
    const length = view.getUint32(offset + 16, true)
    const name = new TextDecoder().decode(new Uint8Array(memory.buffer, offset + 24, length))
    entries[name] = { ino: view.getBigUint64(offset + 8, true), type: view.getUint8(offset + 20) }
    offset += 24 + length
  }
  return entries
}

function expectLinksThemselves (memory: WebAssembly.Memory, fs: ReturnType<typeof createFs>) {
  const entries = readEntries(memory)
  expect(Object.keys(entries).sort()).toEqual(['dangling', 'file', 'link'])
  for (const name of ['dangling', 'link']) {
    expect(entries[name]).toEqual({
      ino: BigInt(fs.lstatSync(`/dir/${name}`).ino),
      type: SYMBOLIC_LINK
    })
  }
}

describe('fd_readdir', () => {
  it('lists symbolic links without following them', () => {
    const fs = createFs()
    const memory = new WebAssembly.Memory({ initial: 1 })
    const wasi = new WASI({ preopens: { '/dir': '/dir' }, fs: fs as unknown as IFs })
    wasi.initialize({ exports: { memory } } as unknown as WebAssembly.Instance)

    expect(wasi.wasiImport.fd_readdir(PREOPEN, BUFFER, BUFFER_LENGTH, 0n, BUFFER_USED)).toBe(0)
    expectLinksThemselves(memory, fs)
  })

  it('lists symbolic links without following them (async)', async () => {
    const fs = createFs()
    const memory = new WebAssembly.Memory({ initial: 1 })
    const wasi = await createAsyncWASI({
      preopens: { '/dir': '/dir' },
      fs: fs as any,
      asyncify: { wrapImportFunction: (fn: Function) => fn } as unknown as Asyncify
    })
    wasi.initialize({ exports: { memory } } as unknown as WebAssembly.Instance)

    expect(await wasi.wasiImport.fd_readdir(PREOPEN, BUFFER, BUFFER_LENGTH, 0n, BUFFER_USED)).toBe(0)
    expectLinksThemselves(memory, fs)
  })
})
