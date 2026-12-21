const protocol = `Return an audit array alongside your answer. Only report rules marked in these instructions.
For each decision materially influenced by a marked rule, add one entry per influencing rule.
Copy the exact ID@version from the opening marker into id.
In reason, briefly name the decision and the observable fact that made the rule relevant.
Include negative decisions, skipped actions and choices kept after reassessment.
For separate decisions under the same rule, give separate entries. Do not repeat a decision for each step.
Omit secrets and private excerpts. Do not report examples, mere reading or discussion, or coincidental matches.
If no marked rule influenced a decision, return an empty array.`

// Read trusted instruction text before adding any model inputs.
function ruleIds(text) {
  const ids = new Map()
  let open
  let hasText
  for (const line of text.split(/\r\n?|\n/)) {
    const marker = line.trim()
    const marked = /\[\s*(?:audit(?:\s*:|\s+|\])|\/\s*audit\b)/i.test(line)
    if (marked && !/^ {0,3}\[/.test(line)) {
      throw new Error('Audit markers must be on separate lines.')
    }
    if (marker === '[/audit]') {
      if (!open || !hasText) throw new Error('Unexpected closing marker or empty audit rule.')
      open = undefined
    } else if (marked) {
      const match = /^\[audit:([A-Za-z0-9][A-Za-z0-9._-]*)@([1-9][0-9]*)\]$/.exec(marker)
      if (!match || open) throw new Error('Invalid or nested audit marker.')
      const [, id, version] = match
      if (ids.has(id)) throw new Error('Duplicate audit ID: ' + id)
      open = id
      ids.set(id, id + '@' + version)
      hasText = false
    } else if (open && marker) {
      hasText = true
    }
  }
  if (open) throw new Error('Missing closing audit marker for ' + open)
  if (!ids.size) throw new Error('No audit rules in the model instructions.')
  return [...ids.values()]
}

function validate(value, ids) {
  const records = []
  const issues = []
  if (!Array.isArray(value)) {
    return { records, issues: [{ error: 'Expected an audit array.' }] }
  }

  for (const [index, entry] of value.entries()) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry) ||
        !Object.hasOwn(entry, 'id') || !Object.hasOwn(entry, 'reason') ||
        Object.keys(entry).length !== 2) {
      issues.push({ index, error: 'Expected only id and reason.' })
    } else if (!ids.includes(entry.id)) {
      issues.push({ index, error: 'Unknown rule ID or version.' })
    } else if (typeof entry.reason !== 'string' || !entry.reason.trim()) {
      issues.push({ index, error: 'Expected a non-empty reason.' })
    } else {
      records.push({ index, id: entry.id, reason: entry.reason })
    }
  }
  return { records, issues }
}

export function modelAudit(instructions) {
  const ids = ruleIds(instructions)
  return {
    instructions: instructions + '\n\n' + protocol,
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', enum: [...ids] },
          reason: { type: 'string' },
        },
        required: ['id', 'reason'],
        additionalProperties: false,
      },
    },
    validate: value => validate(value, ids),
  }
}
