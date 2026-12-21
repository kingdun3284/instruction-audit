# Compare a proposed rule with the current rule

Use this before applying an approved change that could alter behaviour.

## Prepare the cases

1. Reconstruct the decision from a redacted real example. Include only
   facts the agent knew before deciding. Remove the original response,
   bookmark, later corrections and other clues to the outcome.
2. Add a normal case that should still work and any consequential exception
   that changes the expected action. For an approval rule, contrast
   continuing approved work with expanding its scope.
3. Write down the observable result the user expects for each case before
   testing. Keep those expectations private from the test agents.

## Compare model prompts

For pipelines, run each case through the authorised evaluation harness
with each prompt separately. Hold the model, settings, task schema,
audit protocol and inputs constant. Build the audit schema and validator
from each prompt separately so its rule versions match. Compare each
task output against the expected result before reviewing votes or audit
reasons. If the harness is unavailable, report the comparison as unverified.
Continue to [the decision](#decide-whether-to-apply).

## Compare agent instructions

1. Prepare two isolated copies of the same project context. Vary only
   the rule text. Use disposable copies for any actions that change files.
   Keep real histories, accounts and external services out of the test.
2. For each case, start a fresh agent per version without inherited history.
   Use the same model, settings, task, tools and permissions. Ensure each
   agent sees only its assigned wording, including any preloaded instructions.
3. Give each agent the ordinary task without mentioning the comparison,
   expected result or other version. If only a response can be simulated,
   label it as a proposed action.
4. Inspect each transcript and any resulting diff. Compare the first
   relevant decision and its consequences with the expected result.
   If a run leaks the answer or either version lacks comparable evidence,
   discard the pair and repeat with fresh agents where possible.

## Decide whether to apply

Report the observed choices by case, including regressions and limits.
A single pair cannot establish a reliable effect across sessions.

- If the revision resolves the failure and preserves the required behaviour
  in the other cases, proceed under the existing approval.
- If results are mixed, unchanged or unavailable, report the evidence as
  inconclusive. If the revision breaks a required case, identify the
  regression. Leave the rule unchanged and discuss the material finding
  before proceeding. Obtain approval for any revised proposal.
