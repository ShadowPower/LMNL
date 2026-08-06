#!/usr/bin/env node
import { readFile } from 'node:fs/promises'
import { basename } from 'node:path'
import process from 'node:process'
import { validateLMNL, type Diagnostic } from '../src/lmnl/validator'

const args = process.argv.slice(2)
const json = args.includes('--json')
const warningsAsErrors = args.includes('--warnings-as-errors')
const filenames = args.filter(arg => !arg.startsWith('--'))

function usage() {
  console.error(`LMNL 语法检查器

用法：
  npm run check:lmnl -- <文件.lmnl>
  npm run check:lmnl -- <文件.lmnl> --json
  cat song.lmnl | npm run check:lmnl -- - --json

选项：
  --json                输出适合 LLM/程序读取的 JSON
  --warnings-as-errors  警告也返回非零退出状态`)
}

function formatDiagnostic(file: string, diagnostic: Diagnostic): string {
  const label = diagnostic.severity === 'error' ? '错误' : '警告'
  const pointerLength = Math.max(1, diagnostic.endColumn - diagnostic.column + 1)
  const pointer = `${' '.repeat(Math.max(0, diagnostic.column - 1))}${'^'.repeat(pointerLength)}`
  const suggestion = diagnostic.suggestion ? `\n  建议：${diagnostic.suggestion}` : ''
  return `${file}:${diagnostic.line}:${diagnostic.column}  ${label} ${diagnostic.code}：${diagnostic.message}\n` +
    `  ${diagnostic.line} | ${diagnostic.source}\n` +
    `    | ${pointer}${suggestion}`
}

if (filenames.length !== 1 || args.includes('--help')) {
  usage()
  process.exit(args.includes('--help') ? 0 : 2)
}

const filename = filenames[0]
try {
  const source = filename === '-' ? await new Promise<string>((resolve, reject) => {
    let value = ''
    process.stdin.setEncoding('utf8')
    process.stdin.on('data', chunk => { value += chunk })
    process.stdin.on('end', () => resolve(value))
    process.stdin.on('error', reject)
  }) : await readFile(filename, 'utf8')
  const result = validateLMNL(source)

  if (json) {
    console.log(JSON.stringify({ file: filename, ...result }, null, 2))
  } else {
    const displayName = filename === '-' ? '<stdin>' : basename(filename)
    if (result.diagnostics.length) console.log(result.diagnostics.map(item => formatDiagnostic(displayName, item)).join('\n\n'))
    console.log(`\n${result.valid ? '检查通过' : '检查失败'}：${result.summary.errors} 个错误，${result.summary.warnings} 个警告；${result.summary.bars} 个小节，${result.summary.tracks} 条音轨，${result.summary.events} 个事件。`)
  }
  process.exitCode = result.summary.errors > 0 || (warningsAsErrors && result.summary.warnings > 0) ? 1 : 0
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  if (json) console.log(JSON.stringify({ file: filename, valid: false, fatal: `无法读取文件：${message}` }, null, 2))
  else console.error(`无法检查“${filename}”：${message}`)
  process.exitCode = 2
}
