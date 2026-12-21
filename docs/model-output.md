---
read-when: When installing or verifying structured model recording, marking prompt rules or validating and saving pipeline evidence.
---

# Audit a model without shell access

The model reports rule influences in the same response as its decisions.
The pipeline owns storage. The model needs no CLI or shell access.

## Build the request

1. Copy [model-audit.mjs](../scripts/model-audit.mjs) into your project.
   The examples use Node.js 22.12+ and a module beside the calling file.
2. [Mark the rules](specification.md#mark-a-rule) in trusted, plain-text
   instructions. Keep documents and other user inputs separate. The module
   treats marker lines literally, even in fenced examples. Keep examples
   of marker syntax out of the prompt.
3. Call `modelAudit` before sending the request. Fix invalid, duplicate or
   missing rule markers at the source. The Markdown checker cannot inspect
   prompts assembled in code.
4. Send the returned instructions and add the required `audit` field to
   your existing response schema. Keep all existing task fields.

```js
import { modelAudit } from './model-audit.mjs'

const audit = modelAudit(`Decide whether to include the item.
[audit:item.active@1]
Exclude expired items.
[/audit]`)

const instructions = audit.instructions
const schema = {
  type: 'object',
  properties: { include: { type: 'boolean' }, audit: audit.schema },
  required: ['include', 'audit'],
  additionalProperties: false,
}
```

## Read each answer before aggregating

1. Parse the reply and validate the task fields independently. A bad
   audit entry alone should never discard or retry a usable answer.
2. Validate the returned array with the same prompt's validator.

   ```js
   const reply = {
     include: false,
     audit: [{ id: 'item.active@1', reason: 'Exclude the item because it expired.' }],
   }
   const { records, issues } = audit.validate(reply.audit)
   ```

3. Keep both lists. Each valid record has its original zero-based `index`,
   exact versioned `id` and non-blank `reason`. Each issue identifies the
   rejected position and error. A missing or non-array field produces an
   issue without an index. Only two empty lists mean no reported influence.
4. Save each inference separately before voting or merging. Give it a
   stable ID and timestamp. Retain the project, model, prompt revision,
   input reference, outcome, task answer, records and issues. Link retries
   and votes to the same input without overwriting earlier attempts.
   Keep failed attempts distinct from answers with an empty array.

## Verify and review

- The example yields one record at index 0 and no issues. Change the ID
  to `item.active@2` and expect an issue at index 0 with `include` still false.
- Two decisions influenced by the same rule need two entries. Name the
  affected decision in each reason. A rule that merely matches the result
  needs no entry.
- [Install the review skill](review-skill.md).
  Supply the trusted prompt source and a project-scoped evidence export.
  For example, ask `$instruction-review item.active --full` to review the
  pipeline export. Keep sensitive inputs in the host system.
