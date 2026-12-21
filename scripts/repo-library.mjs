#!/usr/bin/env node
// repo-library: generates the documentation block of the root AGENTS.md from document covers, and checks it.
// Specification: https://github.com/kingdun3284/repo-library
// Adoption and manual migration: https://github.com/kingdun3284/repo-library/blob/main/docs/adoption.md
//
// Usage, from anywhere inside the repository:
//   node <path to this file> write   regenerate the block
//   node <path to this file> check   fail when a cover is invalid or the block is out of date

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const EDITION = '4.7.1'
export const BEGIN = '<!-- repo-library:begin -->'
export const END = '<!-- repo-library:end -->'

// Every Markdown file git tracks or would track, so ignored and nested checkouts stay out.
export function listMarkdownFiles(root) {
  const output = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', '*.md'], {
    cwd: root,
    encoding: 'utf8',
  })
  return [...new Set(output.split('\0').filter(Boolean))].filter((file) => existsSync(path.join(root, file))).sort()
}

export function catalogFiles(files) {
  return files.filter((file) => file.startsWith('docs/') || file.endsWith('/AGENTS.md'))
}

function unquote(raw) {
  if (raw.startsWith('"')) {
    if (raw.length < 2 || !raw.endsWith('"')) return { error: 'a double-quoted value must end with "' }
    return { value: raw.slice(1, -1).replace(/\\(["\\])/g, '$1') }
  }
  if (raw.startsWith("'")) {
    if (raw.length < 2 || !raw.endsWith("'")) return { error: "a single-quoted value must end with '" }
    return { value: raw.slice(1, -1).replace(/''/g, "'") }
  }
  if (/: |:$| #|^[-?:,[\]{}#&*!|>%@`]/.test(raw)) {
    return { error: 'quote this value with double quotes, because YAML would misread it' }
  }
  return { value: raw }
}

// Read only our unindented field. Other front matter belongs to its consumers.
export function parseCover(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  if (lines[0] !== '---') return { error: 'missing cover: the file must start with a --- front matter block' }
  const close = lines.indexOf('---', 1)
  if (close === -1) return { error: 'the cover is not closed with ---' }
  let trigger
  let plainCondition = false
  for (const line of lines.slice(1, close)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue
    if (plainCondition && /^[ \t]/.test(line)) return { error: 'read-when must be a single-line condition' }
    plainCondition = false
    if (!line.startsWith('read-when:')) continue
    const match = /^read-when:(?: (.*))?$/.exec(line)
    if (!match) return { error: 'expected a single-line "read-when: ..."' }
    if (trigger) return { error: 'the cover repeats "read-when"' }
    const raw = (match[1] ?? '').trim()
    const { value, error } = unquote(raw)
    plainCondition = !/^["']/.test(raw)
    if (error) return { error: `read-when: ${error}` }
    if (!value.trim()) return { error: 'empty read-when' }
    trigger = value.trim()
  }
  return trigger ? { trigger } : { error: 'the cover has no read-when' }
}

export function renderBlock(entries, command) {
  return [
    BEGIN,
    `<!-- repo-library ${EDITION} | Regenerate with \`${command} write\`. -->`,
    '',
    '## Catalog',
    '',
    '- Before starting a task, read matching documents in full. Skip the rest. For search hits, check `read-when` first.',
    '- Write only what existing sources leave unexplained. Link to code or other documents instead of repeating them.',
    '',
    'Start each Markdown file under `docs/` and each nested `AGENTS.md` with a `read-when` cover.',
    '',
    ...entries.map(({ file, trigger }) => `- ${trigger} [\`${file}\`](${file.split('/').map(encodeURIComponent).join('/')})`),
    END,
  ].join('\n')
}

export function replaceBlock(text, block) {
  const begin = text.indexOf(BEGIN)
  const end = text.indexOf(END)
  if (begin === -1 || end === -1 || end < begin) {
    return { error: `add the lines ${BEGIN} and ${END}, in that order, where the block belongs` }
  }
  if (text.indexOf(BEGIN, begin + 1) !== -1 || text.indexOf(END, end + 1) !== -1) {
    return { error: 'the block markers appear more than once' }
  }
  const after = end + END.length
  // Compare the managed block independently of checkout line endings.
  const normalized = block.replaceAll('\r\n', '\n')
  if (text.slice(begin, after).replaceAll('\r\n', '\n') === normalized) return { text }
  const eol = text.match(/\r?\n/)?.[0] ?? '\n'
  return { text: text.slice(0, begin) + normalized.replaceAll('\n', eol) + text.slice(after) }
}

// Builds the new AGENTS.md text for the repository at root, or lists what prevents it.
export function generate(root, scriptPath) {
  const errors = []
  const entries = []
  for (const file of catalogFiles(listMarkdownFiles(root))) {
    const { trigger, error } = parseCover(readFileSync(path.join(root, file), 'utf8'))
    if (error) errors.push(`${file}: ${error}`)
    else entries.push({ file, trigger })
  }
  const command = `node ${path.relative(root, scriptPath).split(path.sep).join('/')}`
  const block = renderBlock(entries, command)
  const entryPath = path.join(root, 'AGENTS.md')
  if (!existsSync(entryPath)) return { errors: [...errors, 'AGENTS.md: there is no AGENTS.md at the repository root'], command }
  const current = readFileSync(entryPath, 'utf8')
  const { text, error } = replaceBlock(current, block)
  if (error) errors.push(`AGENTS.md: ${error}`)
  return { current, text, errors, command, entryPath }
}

export function main(mode, cwd = process.cwd()) {
  if (mode !== 'write' && mode !== 'check') {
    console.error('usage: node repo-library.mjs <write|check>')
    return 2
  }
  const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd, encoding: 'utf8' }).trim()
  const { current, text, errors, command, entryPath } = generate(root, realpathSync(fileURLToPath(import.meta.url)))
  if (errors.length) {
    for (const error of errors) console.error(`repo-library: ${error}`)
    return 1
  }
  if (mode === 'write') {
    if (text !== current) writeFileSync(entryPath, text)
    console.log(`repo-library: ${text === current ? 'AGENTS.md is already up to date' : 'updated AGENTS.md'}`)
    return 0
  }
  if (text !== current) {
    console.error(`repo-library: the block in AGENTS.md is out of date; run \`${command} write\``)
    return 1
  }
  console.log('repo-library: covers and catalog are up to date')
  return 0
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = main(process.argv[2])
}
