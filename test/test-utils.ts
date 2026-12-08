import { expect, describe, it } from 'vitest'
import * as memfs from 'memfs-browser'
import * as wasmUtil from '../src/index'

export { describe, expect, it, memfs, wasmUtil }

const isNode = typeof process === 'object' && process.versions?.node != null
export const supportsJSPI = typeof (WebAssembly as any).Suspending === 'function'

export async function readWasm (path: string): Promise<ArrayBuffer | Uint8Array> {
  if (isNode) {
    const { readFile } = await import('node:fs/promises')
    return await readFile(new URL(path.replace(/^\/test\//, ''), import.meta.url))
  }

  const response = await fetch(path)
  if (!response.ok) throw new Error(`Failed to load ${path}: ${response.status}`)
  return await response.arrayBuffer()
}

export async function loadWasm (path: string, imports?: WebAssembly.Imports): Promise<WebAssembly.WebAssemblyInstantiatedSource> {
  if (isNode) return await wasmUtil.load(await readWasm(path), imports)
  return await wasmUtil.load(path, imports)
}

export function expectThrow (callback: () => unknown, errorType: new (...args: any[]) => Error, message: RegExp): void {
  let thrown: unknown
  try {
    callback()
  } catch (error) {
    thrown = error
  }

  expect(thrown).toBeInstanceOf(errorType)
  expect((thrown as Error).message).toMatch(message)
}
