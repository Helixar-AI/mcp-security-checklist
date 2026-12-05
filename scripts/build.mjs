// Generates checklist.yaml and docs/checklist.js from checklist.json, the single source.
// Run `node scripts/build.mjs` after editing checklist.json. CI fails if the outputs drift.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const data = JSON.parse(readFileSync(resolve(root, 'checklist.json'), 'utf8'))

const scalar = v => {
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  return JSON.stringify(String(v))
}

function yaml(value, indent = 0) {
  const pad = ' '.repeat(indent)
  if (Array.isArray(value)) {
    if (value.every(v => typeof v !== 'object')) return `[${value.map(scalar).join(', ')}]`
    return '\n' + value.map(v => {
      const body = yaml(v, indent + 2).replace(/^\n/, '')
      return `${pad}- ${body.trimStart()}`
    }).join('\n')
  }
  if (value && typeof value === 'object') {
    return '\n' + Object.entries(value).map(([k, v]) => {
      const out = yaml(v, indent + 2)
      return out.startsWith('\n') ? `${pad}${k}:${out}` : `${pad}${k}: ${out}`
    }).join('\n')
  }
  return scalar(value)
}

const header = '# Generated from checklist.json by scripts/build.mjs. Edit checklist.json, not this file.\n'
writeFileSync(resolve(root, 'checklist.yaml'), header + yaml(data).replace(/^\n/, '') + '\n')
writeFileSync(resolve(root, 'docs/checklist.js'),
  '// Generated from checklist.json by scripts/build.mjs. Edit checklist.json, not this file.\n' +
  `window.MCP_CHECKLIST = ${JSON.stringify(data, null, 2)};\n`)
writeFileSync(resolve(root, 'docs/checklist.json'), JSON.stringify(data, null, 2) + '\n')
