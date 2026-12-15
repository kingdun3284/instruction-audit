#!/usr/bin/env node
// check validates a Git worktree. serve runs the project-local MCP server over stdio.
import { createInterface } from 'node:readline'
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
  return [...parts, line.slice(start)].join(' code ')
}

const validId = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
const validVersion = /^[1-9][0-9]*$/
const versionedId = new RegExp(validId.source.slice(0, -1) + '@' + validVersion.source.slice(1))
const legacyMarker = /^<!--\s*audit(?:\s*:\s*|\s+)(begin|end)\b(?:\s+([a-z0-9._-]+))?/i

// Quoted fences end at the closing run or when the quote container ends.
function* prose(text) {
  const references = new Set(Array.from(text.matchAll(/^ {0,3}(\[audit\s+[^\]\r\n]+\]):/gim),
    match => match[1].toLowerCase()))
  let fence
  let inComment = false
  for (const [index, line] of text.split(/\r\n?|\n/).entries()) {
    const prefix = /^(?: {0,3}>[ \t]?)+/.exec(line)?.[0] ?? ''
    const depth = prefix.split('>').length - 1
    const content = line.slice(prefix.length)
    if (fence && depth < fence.depth) fence = null
    if (fence) {
      if (depth === fence.depth && fence.close.test(content)) fence = null
      continue
    }
    const opener = !inComment && /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(content)
    if (opener && !(opener[1][0] === '`' && opener[2].includes('`'))) {
      const run = opener[1]
      fence = { depth, close: new RegExp('^ {0,3}' + run[0] + '{' + run.length + ',}[ \\t]*$') }
      continue
    }
    if (!inComment && /^( {4}| {0,3}\t)/.test(content)) continue
    let rest = content.includes('`') ? outsideInlineCode(content) : content
    let visible = ''
    let legacy
    while (rest) {
      if (inComment) {
        const end = rest.indexOf('-->')
        if (end < 0) break
        rest = rest.slice(end + 3)
        inComment = false
        continue
      }
      const start = rest.indexOf('<!--')
      legacy = start >= 0 && legacyMarker.exec(rest.slice(start))
      if (start < 0 || legacy) {
        visible += rest
        break
      }
      visible += rest.slice(0, start)
      rest = rest.slice(start + 4)
      inComment = true
    }
    if (!visible.trim()) continue
    // Link labels can start with "Audit:". Only standalone markers opt in.
    const plain = visible.trim().replace(/\[audit:[^\]]*\](?=\(|\[(?!\/audit\])|:)/gi, '')
    const marked = /\[\s*(?:audit\s*:|\/\s*audit\b)/i.test(plain) ||
      (/^\[audit(?:\s+[^\]]*)?\]$/i.test(plain) && !references.has(plain.toLowerCase()))
    yield { number: index + 1, line: line.trim(), marked, legacy }
  }
}

function checkFile(file, text, ids, errors) {
  const stack = []
  for (const { number, line: trimmed, marked, legacy } of prose(text)) {
    const location = file + ':' + number
    if (legacy) {
      const replacement = legacy[1].toLowerCase() === 'end' ? '[/audit]' : '[audit:' + (legacy[2] ?? 'ID') + '@1]'
      errors.push(location + ' Legacy HTML marker. Replace with ' + replacement + '.')
      continue
    }
    if (!marked) {
      if (stack.length) stack.at(-1).hasBody = true
      continue
    }

    if (trimmed === '[/audit]') {
      const block = stack.pop()
      if (!block) errors.push(location + ' Unexpected closing marker.')
      else if (!block.hasBody) errors.push(block.location + ' Empty audit block for "' + block.id + '".')
      continue
    }

    const begin = /^\[audit:([^@\]]*)(?:@([^\]]*))?\]$/.exec(trimmed)
    if (!begin) {
      errors.push(location + ' Malformed audit marker. Use a standalone [audit:ID@version] or [/audit].')
      continue
    }
    const [, id, version] = begin
    if (!id.trim()) errors.push(location + ' Missing audit ID.')
    else if (!validId.test(id)) errors.push(location + ' Invalid audit ID.')
    else if (version === undefined) errors.push(location + ' Missing audit version. Start with [audit:' + id + '@1].')
    else if (!validVersion.test(version)) errors.push(location + ' Invalid audit version. Use a positive integer without leading zeros.')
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

const nonblank = /\S/
const tool = {
  name: 'audit',
  description: 'Call once immediately before each application of an explicitly marked instruction. Copy ID@version from the rule you applied and give a brief factual trigger. Omit secrets. The client transcript is the only record.',
  inputSchema: {
    type: 'object', additionalProperties: false, required: ['id', 'reason'],
    properties: {
      id: { type: 'string', pattern: versionedId.source },
      reason: { type: 'string', pattern: nonblank.source, description: 'Why this rule applies now' }
    }
  },
  annotations: { readOnlyHint: true, openWorldHint: false }
}

function audit(args) {
  if (typeof args?.id !== 'string' || !versionedId.test(args.id) ||
      typeof args.reason !== 'string' || !nonblank.test(args.reason) || Object.keys(args).length !== 2) {
    return { isError: true, content: [{ type: 'text', text: 'Expected only id (ID@version) and a nonempty reason.' }] }
  }
  return { content: [{ type: 'text', text: 'OK' }] }
}

// Only the handshake state lives here. The client transcript holds the bookmarks.
async function serve() {
  // 2025-03-26 requires JSON-RPC batches, which this one-message-per-line server omits.
  const protocols = ['2025-11-25', '2025-06-18', '2024-11-05']
  let phase = 'new'
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  const send = (id, result) => console.log(JSON.stringify({ jsonrpc: '2.0', id, result }))
  const fail = (id, code, message) => console.log(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }))

  for await (const line of createInterface({ input: process.stdin, crlfDelay: Infinity })) {
    let request
    try {
      request = JSON.parse(line)
    } catch {
      fail(null, -32700, 'Parse error')
      continue
    }
    if (request?.jsonrpc !== '2.0' || typeof request.method !== 'string') {
      fail(null, -32600, 'Invalid request')
      continue
    }
    const { method, id, params } = request
    if (id === undefined) {
      if (method === 'notifications/initialized' && phase === 'initializing') phase = 'ready'
      continue
    }
    if (typeof id !== 'string' && !Number.isInteger(id)) {
      fail(null, -32600, 'Invalid request ID')
    } else if (params !== undefined && !object(params)) {
      fail(id, -32602, 'Expected object params')
    } else if (method === 'ping') {
      send(id, {})
    } else if (method === 'initialize' && phase === 'new') {
      if (typeof params?.protocolVersion !== 'string' || !object(params.capabilities) ||
          typeof params.clientInfo?.name !== 'string' || typeof params.clientInfo.version !== 'string') {
        fail(id, -32602, 'Expected protocolVersion, capabilities and clientInfo')
        continue
      }
      phase = 'initializing'
      send(id, {
        protocolVersion: protocols.includes(params.protocolVersion) ? params.protocolVersion : protocols[0],
        capabilities: { tools: {} }, serverInfo: { name: 'instruction-audit', version: '0.3.0' }
      })
    } else if (phase !== 'ready' || method === 'initialize') {
      fail(id, -32600, 'Invalid initialization sequence')
    } else if (method === 'tools/list') {
      send(id, { tools: [tool] })
    } else if (method === 'tools/call') {
      if (params?.name === tool.name) send(id, audit(params.arguments))
      else fail(id, -32602, 'Unknown tool')
    } else {
      fail(id, -32601, 'Method not found')
    }
  }
}

const mode = process.argv.length === 3 && process.argv[2]
try {
  if (mode === 'serve') await serve()
  else if (mode === 'check') process.exitCode = check()
  else {
    console.error('Usage: node scripts/instruction-audit.mjs <check|serve>')
    process.exitCode = 2
  }
} catch (error) {
  console.error('instruction-audit: ' + error.message)
  process.exitCode = 2
}
