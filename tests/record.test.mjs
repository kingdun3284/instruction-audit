import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

function standalone(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'audit CLI '))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const file = 'instruction-audit.mjs'
  copyFileSync(new URL('../scripts/' + file, import.meta.url), join(cwd, file))
  return { cwd, run: (...args) => spawnSync(process.execPath, [file, ...args], {
    cwd, encoding: 'utf8', timeout: 5000
  }) }
}

test('record emits one JSON line with the exact arguments and writes no files', t => {
  const { cwd, run } = standalone(t)
  const reason = '尚未批准 "v2" — it\'s $10.00 & $HOME | test\nsecond line'
  for (const id of ['api.approval-v1@12', 'approval@1', 'approval@1']) {
    const result = run('record', id, reason)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stderr, '')
    assert.equal(result.stdout, JSON.stringify({ audit: 1, id, reason }) + '\n')
  }
  assert.deepEqual(readdirSync(cwd), ['instruction-audit.mjs'])
})

test('invalid bookmarks return no receipt and never echo the reason', t => {
  const { run } = standalone(t)
  for (const id of ['', 'two ids@1', 'approval', 'approval@', 'approval@0',
    'approval@01', 'approval@-1', 'approval@1.2', 'approval@1@2', '@1', 'approval@v1']) {
    const result = run('record', id, 'private input')
    assert.equal(result.status, 1, id)
    assert.equal(result.stdout, '')
    assert.doesNotMatch(result.stderr, /private input/)
  }
  assert.equal(run('record', 'approval@1', ' \t ').status, 1)
})

test('wrong arity and the retired server command cannot create receipts', t => {
  const { run } = standalone(t)
  for (const args of [['serve'], ['record'], ['record', 'approval@1'],
    ['record', 'approval@1', 'unquoted', 'words']]) {
    const result = run(...args)
    assert.equal(result.status, 2)
    assert.equal(result.stdout, '')
    assert.match(result.stderr, /record/)
  }
})
