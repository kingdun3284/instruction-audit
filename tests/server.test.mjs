import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

test('audit over MCP stdio from a different working directory', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'audit-mcp-'))
  const client = new Client({ name: 'test-client', version: '1' })
  t.after(async () => {
    try { await client.close() } finally { await rm(cwd, { recursive: true, force: true }) }
  })
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL('../src/server.mjs', import.meta.url))],
    cwd
  }))
  const { tools } = await client.listTools()
  assert.deepEqual(tools.map(tool => tool.name), ['audit'])
  assert.deepEqual(tools[0].inputSchema.required.sort(), ['id', 'reason'])
  const call = args => client.callTool({ name: 'audit', arguments: args })
  const args = { id: 'api.approval-v1', reason: '尚未確認 API 改動方案。' }

  await t.test('each application gets a minimal acknowledgement', async () => {
    for (let i = 0; i < 2; i++) {
      const result = await call(args)
      assert.ok(!result.isError)
      assert.deepEqual(result.content, [{ type: 'text', text: 'OK' }])
    }
  })
  await t.test('reject missing, invalid and extra fields', async () => {
    for (const bad of [
      {}, { id: 'approval' }, { reason: 'pending' }, { ...args, id: 'two ids' },
      { ...args, id: '' }, { ...args, reason: '  ' }, { ...args, reason: 5 },
      { ...args, action: 'duplicate metadata' }
    ]) assert.equal((await call(bad)).isError, true)
  })
  await t.test('still accepts valid calls and leaves no files in the project', async () => {
    assert.ok(!(await call(args)).isError)
    assert.deepEqual(await readdir(cwd), [])
  })
})
