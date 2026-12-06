import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as esbuild from 'esbuild'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))

mkdirSync(path.join(root, 'lib'), { recursive: true })

// 1. Build Host entry (ESM)
await esbuild.build({
  entryPoints: [path.join(root, 'src/index.ts')],
  outfile: path.join(root, 'lib/index.js'),
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node20',
  external: ['@deepseek-ai/cordis', '@deepseek-ai/schemastery'],
})

// 2. Build Client entry wrapped for DeepSeek Harness window.__ModuleLoader__
const clientResult = await esbuild.build({
  entryPoints: [path.join(root, 'src/client/index.ts')],
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  jsx: 'automatic',
  external: ['react', 'react/jsx-runtime', 'react-dom', '@deepseek-ai/cordis'],
})

const rawClientCode = clientResult.outputFiles[0].text
const wrappedClientCode = [
  `window.__ModuleLoader__.load({`,
  `\tid: ${JSON.stringify(pkg.name)},`,
  `\tfactory: (require) => {`,
  `\t\tvar module = { exports: {} };`,
  `\t\tvar exports = module.exports;`,
  rawClientCode,
  `\t\treturn module.exports;`,
  `\t}`,
  `});`,
  ``,
].join('\n')

writeFileSync(path.join(root, 'lib/client.js'), wrappedClientCode, 'utf8')

// 3. Build pure logic bundle for Node unit tests
await esbuild.build({
  entryPoints: [path.join(root, 'src/client/season.ts')],
  outfile: path.join(root, 'lib/season.testable.mjs'),
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
})

console.log(`[build] Built ${pkg.name} -> lib/index.js & lib/client.js`)
