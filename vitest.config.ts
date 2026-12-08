import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

const commonTest = [
  'test/abort/index.test.js',
  'test/assert/index.test.js',
  'test/asyncify/index.test.js',
  'test/clock/index.test.js',
  'test/directory/index.test.js',
  'test/exit/index.test.js',
  'test/ftruncate/index.test.js',
  'test/getentropy/index.test.js',
  'test/getenv/index.test.js',
  'test/issue11/index.test.js',
  'test/jspi/index.test.js',
  'test/memory/index.test.js',
  'test/stdin/index.test.js',
  'test/stdout/index.test.js',
  'test/thread/index.test.js'
]
const nodeTest = commonTest.filter((file) => !file.endsWith('/thread/index.test.js'))

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'node',
          include: [
            'test/node/**/*.test.ts',
            ...nodeTest
          ],
          environment: 'node'
        }
      },
      {
        plugins: [
          nodePolyfills({
            include: ['buffer'],
            globals: {
              Buffer: true,
              global: false,
              process: false
            }
          })
        ],
        test: {
          name: 'browser',
          include: [
            'test/browser/**/*.test.ts',
            ...commonTest
          ],
          browser: {
            enabled: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
            headless: true
          }
        }
      }
    ]
  },
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp'
    }
  }
})
