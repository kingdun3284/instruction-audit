import test from 'node:test'
import assert from 'node:assert/strict'
import { modelAudit } from '../scripts/model-audit.mjs'

const prompt = `Classify each item.
[audit:item.active@12]
Exclude expired items.
[/audit]
[audit:region-1@2]
Include local items.
[/audit]`
const audit = modelAudit(prompt)
const first = { id: 'item.active@12', reason: 'Exclude A because it expired.' }

test('builds a strict schema for the exact prompt versions', () => {
  const result = modelAudit(prompt.replaceAll('\n', '\r\n'))
  assert.ok(result.instructions.startsWith(prompt.replaceAll('\n', '\r\n')))
  assert.match(result.instructions, /empty array/)
  assert.deepEqual(result.schema, {
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: { type: 'string', enum: ['item.active@12', 'region-1@2'] },
        reason: { type: 'string' },
      },
      required: ['id', 'reason'],
      additionalProperties: false,
    },
  })
})

test('rejects ambiguous or incomplete prompt markers before inference', () => {
  for (const text of [
    'No rules', '[/audit]', '[audit:id@1]\nKeep.', '[audit:id@1]\n  \n[/audit]',
    prompt.replace('@12', ''), prompt.replace('@12', '@01'),
    prompt.replace('region-1', 'item.active'), prompt.replace('item.active', 'two ids'),
    prompt.replace('Exclude', '[audit bar@1]\nExclude'),
    prompt.replace('Exclude', '[audit:extra@1]\nExclude'),
    prompt.replace('[audit:', 'Inline [audit:'),
  ]) assert.throws(() => modelAudit(text), /audit/i)
})

test('preserves separate decisions and multiple influences in response order', () => {
  const entries = [first, { ...first, reason: 'Keep B because it is current.' },
    { id: 'region-1@2', reason: 'Keep B because it is local.' }]
  assert.deepEqual(audit.validate(entries), {
    records: entries.map((entry, index) => ({ index, ...entry })), issues: [],
  })
})

test('distinguishes an empty report from missing or malformed evidence', () => {
  assert.deepEqual(audit.validate([]), { records: [], issues: [] })
  for (const value of [undefined, null, {}, false, '[]']) {
    const { records, issues } = audit.validate(value)
    assert.deepEqual(records, [])
    assert.equal(issues.length, 1)
  }
})

test('retains valid evidence and reports bad positions without echoing input', () => {
  const invalid = [
    null, [], 'private', {}, { ...first, extra: true },
    ...['item.active', 'item.active@11', 'Item.active@12', 'other@1', 1].map(id => ({ ...first, id })),
    ...[null, ' \t', 1, {}].map(reason => ({ ...first, reason })),
  ]
  const reply = Object.freeze({ eligible: false, audit: [...invalid, first] })
  const { records, issues } = audit.validate(reply.audit)
  assert.deepEqual(records, [{ index: invalid.length, ...first }])
  assert.deepEqual(issues.map(issue => issue.index), invalid.map((_, i) => i))
  assert.doesNotMatch(JSON.stringify(issues), /private|Exclude A/)
  assert.equal(reply.eligible, false)
})
