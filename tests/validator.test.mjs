import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const begin = (id, version = 1) => '[audit:' + id + '@' + version + ']'
const end = '[/audit]'
const block = (id, version) => [begin(id, version), 'Check the API.', end].join('\n')

function project(t, name = 'project') {
  const base = mkdtempSync(join(tmpdir(), 'audit-check-'))
  t.after(() => rmSync(base, { recursive: true, force: true }))
  const root = join(base, name)
  mkdirSync(root)
  const git = (...args) => execFileSync('git', args, { cwd: root })
  git('init', '-q')
  mkdirSync(join(root, 'docs'))
  copyFileSync(new URL('../scripts/instruction-audit.mjs', import.meta.url), join(root, 'check.mjs'))
  const put = (name, text) => writeFileSync(join(root, name), text)
  const run = (...args) => spawnSync(process.execPath, ['../check.mjs', ...args], {
    cwd: join(root, 'docs'), encoding: 'utf8'
  })
  return { root, git, put, run }
}

test('standalone copy checks the whole working tree and reports both duplicate locations', t => {
  const { root, git, put, run } = project(t)
  put('AGENTS.md', block('api.compatibility'))
  git('add', 'AGENTS.md')
  const doc = '---\r\nread-when: When editing APIs.\r\n---\r\n' + block('api.compatibility', 12)
  put('docs/API rules.MD', doc)
  const result = run('check')
  assert.equal(result.status, 1)
  assert.match(result.stderr, /docs\/API rules.MD:4 Duplicate audit ID "api.compatibility". First declared at AGENTS.md:1/)
  assert.equal(readFileSync(join(root, 'docs/API rules.MD'), 'utf8'), doc)
  put('AGENTS.md', block('API.compatibility'))
  assert.equal(run('check').status, 0)
})

test('missing versions suggest migration and malformed versions fail', t => {
  const { put, run } = project(t)
  put('rules.md', '[audit:old.id]\nExisting rule\n[/audit]')
  const old = run('check')
  assert.equal(old.status, 1)
  assert.match(old.stderr, /rules.md:1 .*\[audit:old\.id@1\]/)
  const invalid = ['', '0', '01', '-1', '1.2', '1@2', 'v1']
  put('rules.md', invalid.map((v, i) => block('rule' + i, v)).join('\n'))
  const result = run('check')
  assert.equal(result.status, 1)
  assert.equal(result.stderr.match(/Invalid audit version/g)?.length, invalid.length)
  put('rules.md', block('old.id', 12))
  assert.equal(run('check').status, 0)
})

test('rejects syntax errors, missing boundaries and same-file duplicates', t => {
  const { put, run } = project(t)
  put('a.md', [
    end, '[audit:]', 'Body', end, begin('my rule'), 'Body', end,
    '[audit:approval', begin('outer'), begin('inner'), 'Body', end,
    'Body', end, begin('blank'), '   ', end, block('repeat'), block('repeat'),
    'Inline ' + begin('inline'), begin('unclosed'), 'Body'
  ].join('\n'))
  put('b.md', end)
  const result = run('check')
  assert.equal(result.status, 1)
  for (const message of [
    'a.md:1 Unexpected', 'a.md:2 Missing audit ID', 'a.md:5 Invalid audit ID',
    'a.md:8 Malformed', 'a.md:10 Nested', 'a.md:15 Empty', 'a.md:21 Duplicate',
    'a.md:24 Malformed', 'a.md:25 Missing closing', 'b.md:1 Unexpected'
  ]) assert.ok(result.stderr.includes(message), result.stderr)
})

test('ignores fenced, indented and inline examples, ignored files, deleted files and symlinks', t => {
  const { root, git, put, run } = project(t)
  put('example.markdown', [
    '````md', '```', end, '~~~', '````', '   ~~~markdown', end, '~~~~',
    '    ' + end, 'Use `' + end + '` to close.',
    'Use ``' + end + ' `a`` here.', block('x_1-a.2')
  ].join('\n'))
  put('.gitignore', 'ignored.md\n')
  put('ignored.md', end)
  symlinkSync('ignored.md', join(root, 'link.md'))
  put('removed.md', end)
  git('add', 'removed.md')
  rmSync(join(root, 'removed.md'))
  const result = run('check')
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /checked 1 unique/)
})

test('no write mode or implicit file selection', t => {
  const { run } = project(t)
  for (const args of [[], ['write'], ['check', 'docs']]) assert.equal(run(...args).status, 2)
})

test('preserves spaces at the end of the worktree path', { skip: process.platform === 'win32' }, t => {
  const { put, run } = project(t, 'project ')
  put('AGENTS.md', end)
  const result = run('check')
  assert.equal(result.status, 1)
  assert.match(result.stderr, /AGENTS.md:1 Unexpected closing marker/)
})

test('ignores quoted fences without hiding subsequent top-level markers', t => {
  const { put, run } = project(t)
  put('guide.md', [
    '> ```md', '> ' + begin('same'), '> example', '> ' + end, '> ```',
    '> > ~~~~', '> > ' + end, '> > ~~~', '> > ' + end, '> > ~~~~',
    '> ```md', '> ' + end, '', block('same')
  ].join('\n'))
  const result = run('check')
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /checked 1 unique/)
})

test('reports malformed markers without reserving ordinary Markdown links', t => {
  const { put, run } = project(t)
  put('guide.md', [
    '[audit report](report.md)', '[audit example]', 'Body',
    '[/audit extra]', 'Use `[/audit]` to close.', '[audit](audit.md)',
    '[Audit: Q1](file.md)', '[Audit report]', '[Audit report]: report.md',
    '[audit results][q1]', '[q1]: report.md', '[Audit: Q2][q1]'
  ].join('\n'))
  const result = run('check')
  assert.equal(result.status, 1)
  assert.deepEqual(result.stderr.trim().split('\n').map(line => line.split(' ')[0]), ['guide.md:2', 'guide.md:4'])
})

test('old HTML markers prompt migration while examples and ordinary comments stay inert', t => {
  const { put, run } = project(t)
  put('guide.md', [
    '<!-- audit:begin old.id -->', 'Body', '<!-- audit:end -->',
    '`<!-- audit:begin demo -->`', '<!-- audit results -->',
    '<!--', begin('hidden'), end, '-->', '<!-- [audit:hidden] -->'
  ].join('\n'))
  const result = run('check')
  assert.equal(result.status, 1)
  assert.match(result.stderr, /guide.md:1 .*\[audit:old.id@1\]/)
  assert.match(result.stderr, /guide.md:3 .*\[\/audit\]/)
  assert.equal(result.stderr.trim().split('\n').length, 2)
})

test('the literal protocol and rule work together in an adopted AGENTS.md', t => {
  const { put, run } = project(t)
  const source = readFileSync(new URL('../AGENTS.md', import.meta.url), 'utf8')
  const protocol = source.slice(source.indexOf('## Instruction Audit'), source.indexOf('<!-- repo-library:begin -->'))
  assert.ok(protocol.includes('`[audit:ID@version]`') && protocol.includes('`[/audit]`'))
  put('AGENTS.md', protocol + '[audit:approval@1]\nAsk for approval.\n[/audit]\n')
  const result = run('check')
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /checked 1 unique/)
})

test('comments alone cannot fill a block, but visible text still counts', t => {
  const { put, run } = project(t)
  put('guide.md', [
    begin('single'), '<!-- later --> <!-- todo -->', end,
    begin('multi'), '<!--', 'commented out', '-->', end,
    begin('real'), '<!-- note --> Do this. <!-- note -->', end,
    begin('quote'), '> <!-- only -->', end
  ].join('\n'))
  const result = run('check')
  assert.equal(result.status, 1)
  assert.match(result.stderr, /guide.md:1 Empty/)
  assert.match(result.stderr, /guide.md:4 Empty/)
  assert.match(result.stderr, /guide.md:12 Empty/)
  assert.equal(result.stderr.trim().split('\n').length, 3)
})
