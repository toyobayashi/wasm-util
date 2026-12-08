import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ensureMemoryFor } from '../../src/wasi/preview1'

describe('shared memory refresh', () => {
  it('refreshes a stale memory buffer only when the requested range exceeds it', () => {
    let growCalls = 0
    let buffer = new ArrayBuffer(64)
    const memory = {
      get buffer () {
        return buffer
      },
      grow (pages: number) {
        expect(pages).toBe(0)
        growCalls++
        buffer = new ArrayBuffer(128)
        return 1
      }
    } as unknown as Pick<WebAssembly.Memory, 'buffer' | 'grow'>

    expect(ensureMemoryFor(memory, 64).byteLength).toBe(64)
    expect(growCalls).toBe(0)

    expect(ensureMemoryFor(memory, 65).byteLength).toBe(128)
    expect(growCalls).toBe(1)
  })

  it('refreshes the buffer before every preview1 guest-memory access', () => {
    const preview1 = readFileSync(new URL('../../src/wasi/preview1.ts', import.meta.url), 'utf8')
    expect(preview1).not.toMatch(/getMemory\(this\)(?!\s*\/\/ no guest memory)/)
  })
})
