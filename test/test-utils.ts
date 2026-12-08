import { expect, describe, it } from 'vitest'
import * as memfs from 'memfs-browser'
import * as wasmUtil from '../src/index'

export { describe, expect, it, memfs, wasmUtil }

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
