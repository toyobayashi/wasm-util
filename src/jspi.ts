import type { AsyncifyExportFunction, Callable } from './asyncify'
import { wrapInstanceExports } from './wasi/util'
import { _WebAssembly } from './webassembly'

function checkWebAssemblySuspending (): any {
  const WebAssemblySuspending = (_WebAssembly as any).Suspending
  if (typeof WebAssemblySuspending !== 'function') {
    throw new Error(
      'WebAssembly.Suspending is not supported in this environment.'
    )
  }
  return WebAssemblySuspending
}

function checkWebAssemblyPromising (): any {
  const WebAssemblyPromising = (_WebAssembly as any).promising
  if (typeof WebAssemblyPromising !== 'function') {
    throw new Error(
      'WebAssembly.promising is not supported in this environment.'
    )
  }
  return WebAssemblyPromising
}

/** @public */
export function wrapAsyncImport<T extends (...args: any[]) => any> (
  f: T
): (...args: [object, ...Parameters<T>]) => ReturnType<T> {
  const WebAssemblySuspending = checkWebAssemblySuspending()
  return new WebAssemblySuspending(f)
}

/** @public */
export function wrapAsyncExport<T extends Function = any> (
  f: Function
): T {
  const WebAssemblyPromising = checkWebAssemblyPromising()
  return WebAssemblyPromising(f)
}

/** @public */
export type PromisifyExports<T, U> = T extends Record<string, any>
  ? {
      [P in keyof T]: T[P] extends Callable
        ? U extends Array<keyof T>
          ? P extends U[number]
            ? AsyncifyExportFunction<T[P]>
            : T[P]
          : AsyncifyExportFunction<T[P]>
        : T[P]
    }
  : T

/** @public */
export function wrapExports<T extends WebAssembly.Exports> (exports: T): PromisifyExports<T, void>
/** @public */
export function wrapExports<T extends WebAssembly.Exports, U extends Array<keyof T>> (exports: T, needWrap: U): PromisifyExports<T, U>
/** @public */
export function wrapExports<T extends WebAssembly.Exports, U extends Array<keyof T>> (exports: T, needWrap?: U): PromisifyExports<T, U> {
  return wrapInstanceExports(exports, (exportValue, name) => {
    let ignore = typeof exportValue !== 'function'
    if (Array.isArray(needWrap)) {
      ignore = ignore || (needWrap.indexOf(name as any) === -1)
    }
    return ignore ? exportValue : wrapAsyncExport(exportValue as any)
  }) as PromisifyExports<T, U>
}
