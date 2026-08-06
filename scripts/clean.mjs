import { rm } from 'node:fs/promises'

const generatedPaths = [
  'dist',
  'vite.config.js',
  'vite.config.d.ts',
  'tsconfig.app.tsbuildinfo',
  'tsconfig.node.tsbuildinfo',
  'tsconfig.tsbuildinfo',
]

await Promise.all(generatedPaths.map(path => rm(path, { recursive: true, force: true })))
