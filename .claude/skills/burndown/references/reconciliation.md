# Reconcile landings and finish the scope

## 6. Reconcile every issue that landed

Only once the merge shows on `origin/main`, reconcile each finished issue in dependency order with
[GitHub tracker rules, Reconcile](github.md#reconcile): verify criteria, close, confirm the Project
card reads Done, post the receipt, name newly unblocked issues. A partially delivered issue stays
open. A `spike` closes on its findings or decision record; its receipt says there was no PR.

When several issues land together, reconcile them in one pass in dependency order.

## 7. Next landing, or close the scope

Tear down what the landing finished, scoped to the ledger: dev servers, worktrees (before their
branches) and subagents. Keep a stack's worktree until the whole stack has merged. The
[cleanup pass](cleanup.md) owns how.

Refetch the scope (issues move outside this session), recompute the plan and continue. A changed
plan needs approval as the entry point's authorization rules set out.

Keep a round-trip tally in the run's scratch space: for each fix round, restack, CI failure or
builder stop, the layer, the cause and any process change. Report confirmed lessons as proposed
edits to this skill.

**Discoveries.** File a defect this work created, or a gap a review deferred, as
[GitHub tracker rules, Discoveries](github.md#discoveries) describes, and burn it in this run while
inside the estimate; a small fix may ride the next open layer. Group a review's minor deferred
items into one issue. When burning discoveries would exceed the estimate, stop and ask with them
grouped and sized.

**The scope is complete** when a final refetch shows every issue in it, discoveries included,
closed with a verified disposition and a receipt. Then use
[GitHub tracker rules, Finish](github.md#finish) to close any milestone that is done.

For a multi-issue scope, run `sync-docs` once from `main` as a standalone docs PR that advances
the `docs-synced-through` marker over the range this scope merged. Report the issue count, PR
count and date range.

**The scope is blocked** when no open issue can start: name each blocker and stop.
