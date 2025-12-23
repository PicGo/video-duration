import { defineConfig } from 'tsdown'

export default defineConfig({
  exports: true,
  entry: ['src/index.ts', 'src/cli.ts'],
  banner: ({ fileName }) => (fileName.startsWith('cli.') ? '#!/usr/bin/env node\n' : undefined),
  // ...config options
  format: ['cjs', 'esm'],
  clean: true,
  minify: true,
  target: 'node20'
})
