#!/usr/bin/env node
// Standalone, read-only marker check. Run from any directory in a Git worktree.
import { execFileSync } from 'node:child_process'
import { lstatSync, readFileSync, realpathSync } from 'node:fs'
import { join } from 'node:path'

// Only a run of the same length closes an inline code span. Unpaired
// backticks are literal and must not conceal a later malformed marker.
function outsideInlineCode(line) {
  const runs = [...line.matchAll(/`+/g)]
  const next = new Map()
  const ends = []
  for (let i = runs.length - 1; i >= 0; i--) {
    const size = runs[i][0].length
    ends[i] = next.get(size)
    next.set(size, i)
  }
  let start = 0
  const parts = []
  for (let i = 0; i < runs.length; i++) {
    if (ends[i] === undefined) continue
    parts.push(line.slice(start, runs[i].index))
    i = ends[i]
    start = runs[i].index + runs[i][0].length
  }
  return [...parts, line.slice(start)].join(' ')
}

const validId = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
const marker = /<!--\s*audit\s*:/i

function checkFile(file, text, ids, errors) {
  const stack = []
  let fence
  for (const [index, line] of text.split(/\r\n?|\n/).entries()) {
    const location = file + ':' + (index + 1)
    if (fence) {
      if (fence.test(line)) fence = null
      continue
    }
    const opener = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line)
    if (opener && !(opener[1][0] === '`' && opener[2].includes('`'))) {
      const run = opener[1]
      fence = new RegExp('^ {0,3}' + run[0] + '{' + run.length + ',}[ \\t]*$')
      continue
    }
    // Top-level indented code and inline code can contain marker examples.
    if (/^( {4}| {0,3}\t)/.test(line)) continue
    const trimmed = line.trim()
    if (!marker.test(trimmed) || !marker.test(outsideInlineCode(trimmed))) {
      if (trimmed && stack.length) stack.at(-1).hasBody = true
      continue
    }

    if (trimmed === '<!-- audit:end -->') {
      const block = stack.pop()
      if (!block) errors.push(location + ' Unexpected closing marker.')
      else if (!block.hasBody) errors.push(block.location + ' Empty audit block for "' + block.id + '".')
      continue
    }

    const begin = /^<!-- audit:begin(?: (.*))? -->$/.exec(trimmed)
    if (!begin) {
      errors.push(location + ' Malformed audit marker. Use a standalone <!-- audit:begin ID --> or <!-- audit:end -->.')
      continue
    }
    const id = begin[1] ?? ''
    if (!id.trim()) errors.push(location + ' Missing audit ID.')
    else if (!validId.test(id)) errors.push(location + ' Invalid audit ID.')
    else if (ids.has(id)) errors.push(location + ' Duplicate audit ID "' + id + '". First declared at ' + ids.get(id) + '.')
    else ids.set(id, location)

    if (stack.length) errors.push(location + ' Nested audit block inside ' + stack.at(-1).location + '.')
    stack.push({ location, id: validId.test(id) ? id : '?', hasBody: false })
  }
  for (const block of stack) errors.push(block.location + ' Missing closing marker for "' + block.id + '".')
}

function check() {
  const root = realpathSync(execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).replace(/\n$/, ''))
  const files = execFileSync('git', [
    'ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', ':(icase)*.md', ':(icase)*.markdown'
  ], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  const ids = new Map()
  const errors = []
  for (const file of [...new Set(files.split('\0').filter(Boolean))].sort()) {
    const path = join(root, file)
    if (!lstatSync(path, { throwIfNoEntry: false })?.isFile() || realpathSync(path) !== path) continue
    checkFile(file, readFileSync(path, 'utf8'), ids, errors)
  }
  for (const error of errors) console.error(error)
  if (errors.length) return 1
  console.log('instruction-audit: checked ' + ids.size + ' unique audit IDs.')
  return 0
}

if (process.argv.length !== 3 || process.argv[2] !== 'check') {
  console.error('Usage: node scripts/instruction-audit.mjs check')
  process.exitCode = 2
} else {
  try {
    process.exitCode = check()
  } catch (error) {
    console.error('instruction-audit: ' + error.message)
    process.exitCode = 2
  }
}
