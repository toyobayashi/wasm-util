/// <reference path="../../dist/wasm-util.d.ts" />
/// <reference path="../../node_modules/memfs-browser/index.d.ts" />

describe('issue11', function () {
  function createFs () {
    const vol = memfs.Volume.fromJSON({
      '/issue11.dir': null
    })
    return memfs.createFsFromVolume(vol)
  }

  function createWasi () {
    return new wasmUtil.WASI({
      returnOnExit: true,
      preopens: {
        'issue11.dir': 'issue11.dir'
      },
      fs: createFs()
    })
  }

  it('fd_seek and filestat_set_times', async function () {
    const wasi = createWasi()
    const { instance } = await wasmUtil.load('/test/issue11/issue11.wasm', wasi.getImportObject())
    wasi.start(instance)
  })
})
