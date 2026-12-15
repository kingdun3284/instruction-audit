import { execFileSync, spawnSync } from 'node:child_process'
import test from 'node:test'
import assert from 'node:assert/strict'
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const script = new URL('../scripts/instruction-audit.mjs', import.meta.url)

test('audit over MCP stdio from a different working directory', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'audit-mcp-'))
  const installed = join(cwd, 'instruction-audit.mjs')
  await copyFile(script, installed)
  const client = new Client({ name: 'test-client', version: '1' })
  t.after(async () => {
    try { await client.close() } finally { await rm(cwd, { recursive: true, force: true }) }
  })
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: [installed, 'serve'],
    cwd: tmpdir()
  }))
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  assert.deepEqual(client.getServerVersion(), { name: pkg.name, version: pkg.version })
  await client.ping()
  const { tools } = await client.listTools()
  assert.deepEqual(tools.map(tool => tool.name), ['audit'])
  assert.deepEqual(tools[0].inputSchema.required.sort(), ['id', 'reason'])
  const call = args => client.callTool({ name: 'audit', arguments: args })
  const args = { id: 'api.approval@1', reason: '尚未確認 API 改動方案。' }

  await t.test('each application gets a minimal acknowledgement', async () => {
    for (let i = 0; i < 2; i++) {
      const result = await call(args)
      assert.ok(!result.isError)
      assert.deepEqual(result.content, [{ type: 'text', text: 'OK' }])
    }
  })
  await t.test('independent sessions may report different text versions in any order', async () => {
    for (const id of ['approval@12', 'approval@1']) {
      assert.ok(!(await call({ ...args, id })).isError)
    }
    for (const id of ['approval', 'approval@', 'approval@0', 'approval@01', 'approval@-1',
      'approval@1.2', 'approval@1@2', '@1', 'approval@v1']) {
      assert.equal((await call({ ...args, id })).isError, true, id)
    }
  })
  await t.test('reject missing, invalid and extra fields', async () => {
    for (const bad of [
      {}, { id: 'approval@1' }, { reason: 'pending' }, { ...args, id: 'two ids@1' },
      { ...args, id: '' }, { ...args, reason: '  ' }, { ...args, reason: 5 },
      { ...args, action: 'duplicate metadata' }
    ]) assert.equal((await call(bad)).isError, true)
  })
  await t.test('still accepts valid calls and leaves no files in the project', async () => {
    assert.ok(!(await call(args)).isError)
    assert.deepEqual(await readdir(cwd), ['instruction-audit.mjs'])
  })
})

test('stdio negotiates before tools, ignores notifications and recovers from bad input', () => {
  const params = { protocolVersion: '2025-03-26', clientInfo: { name: 'test', version: '1' }, capabilities: {} }
  const init = { method: 'initialize', params }
  const ready = { method: 'notifications/initialized' }
  const list = { method: 'tools/list' }
  const input = [
    '{', null, ready, { id: 1, ...list }, { id: 2, method: 'initialize', params: {} },
    { id: 'hello', ...init }, { id: 3, ...list }, ready, { id: 4, ...list },
    { id: 5, ...init }, { method: 'notifications/cancelled' },
    { id: 6, method: 'unknown' }, { id: 7, method: 'tools/call', params: { name: 'unknown' } },
    { id: 0, method: 'ping' }
  ].map(x => x === null ? 'null' : typeof x === 'string' ? x : JSON.stringify({ jsonrpc: '2.0', ...x }))
  const proc = spawnSync(process.execPath, [fileURLToPath(script), 'serve'], {
    input: input.join('\r\n') + '\r\n', encoding: 'utf8', timeout: 5000
  })
  assert.equal(proc.status, 0, proc.stderr)
  const replies = proc.stdout.trim().split('\n').map(line => JSON.parse(line))
  assert.deepEqual(replies.map(x => x.id), [null, null, 1, 2, 'hello', 3, 4, 5, 6, 7, 0])
  assert.deepEqual(replies.map(x => x.error?.code), [
    -32700, -32600, -32600, -32602, undefined, -32600, undefined, -32600, -32601, -32602, undefined
  ])
  assert.equal(replies[4].result.protocolVersion, '2025-11-25')
  assert.equal(replies[6].result.tools[0].name, 'audit')
  assert.deepEqual(replies.at(-1).result, {})
})

test('documented client settings launch the project copy from a subdirectory', async t => {
  const guide = await readFile(new URL('../docs/installation.md', import.meta.url), 'utf8')
  const json = JSON.parse(guide.split('```json')[1].split('```')[0])
  const { command, args } = json.mcpServers.instruction_audit
  const toml = guide.split('```toml')[1].split('```')[0]
  assert.equal(JSON.parse(toml.match(/^command = (.+)$/m)[1]), command)
  assert.deepEqual(JSON.parse(toml.match(/^args = (.+)$/m)[1]), args)

  const root = await mkdtemp(join(tmpdir(), 'audit project '))
  const client = new Client({ name: 'test-client', version: '1' })
  t.after(async () => {
    try { await client.close() } finally { await rm(root, { recursive: true, force: true }) }
  })
  execFileSync('git', ['init', '-q'], { cwd: root })
  await mkdir(join(root, 'scripts'))
  await copyFile(script, join(root, 'scripts/instruction-audit.mjs'))
  const cwd = join(root, 'docs')
  await mkdir(cwd)
  await client.connect(new StdioClientTransport({ command, args, cwd }))
  const result = await client.callTool({ name: 'audit', arguments: { id: 'test@1', reason: 'Verify local startup' } })
  assert.deepEqual(result.content, [{ type: 'text', text: 'OK' }])
})
