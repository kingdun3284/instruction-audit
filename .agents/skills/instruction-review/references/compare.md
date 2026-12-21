# Compare a proposed rule with the current rule

Use this before applying an approved change that could alter behaviour.

## Prepare the cases

1. Reconstruct the decision from a redacted real example. Include only
   facts available before the decision. Remove the original response,
   bookmark, later corrections and other clues to the outcome.
2. Add a normal case that should still work and any consequential exception
   that changes the expected action. For an approval rule, contrast
   continuing approved work with expanding its scope.
3. Write down the observable result the user expects for each case before
   testing. Keep the expected results out of the test inputs.

## Run the cases

Use the comparison procedure in the source guide already selected for
this review. Record what each version did and how it affected the result.

## Decide whether to apply

Report the observed choices by case, including regressions and limits.
A single pair cannot establish a reliable effect across runs.

- If the revision resolves the failure and preserves the required behaviour
  in the other cases, proceed under the existing approval.
- If results are mixed, unchanged or unavailable, report the evidence as
  inconclusive. If the revision breaks a required case, identify the
  regression. Leave the rule unchanged and discuss the material finding
  before proceeding. Obtain approval for any revised proposal.
