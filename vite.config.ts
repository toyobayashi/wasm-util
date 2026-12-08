import { defineConfig } from 'vite'

export default defineConfig({
  define: {
    'process.env.NODE_DEBUG_NATIVE': 'undefined',
    'process.env.NODE_ENV': JSON.stringify('production')
  },
  build: {
    target: 'es2019',
    minify: false,
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: 'wasm-util'
    }
  }
})
