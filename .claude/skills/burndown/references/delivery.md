# Build, review and land

Read this when an approved group is ready to build. Read [reconciliation](reconciliation.md)
after each landing, before calling an issue finished.

## 4. Build a layer

Each layer gets its own worktree under `.claude/worktrees/` and its own branch, named
`<type>/<issue>-<short-slug>` (for example `feat/24-tic-tac-toe-logic`). Record both in the ledger.
Items 1, 2 and 5 are the build stage, 4 is the review stage, 3 is the orchestrator's.

1. **REQUIRED SUB-SKILL:** `superpowers:test-driven-development`. Write the failing test first and
   watch it fail, then the code. Game rules live in pure modules (`logic.ts`) with unit tests;
   components get React Testing Library tests driven by `user-event`. Run the whole gate before
   handing back: every one of `npm run lint`, `typecheck`, `test`, `build` and `test:e2e` that
   exists. Keep scratch probes outside the checkout.
2. Invoke `sync-docs` in the layer that ships the behavior it documents. Never advance the
   `docs-synced-through` marker in a layer.
3. The orchestrator walks the layer (below). What this layer introduced goes to item 5; what
   predates it is filed with the base comparison that proves so.
4. Review at the tier's depth before submitting, since reviewing an open PR costs another CI
   cycle. Self-verify is the orchestrator's own read of the diff and the gate output. Standard and
   full adversarial use reviewer subagents at the review stage's model and the
   [finding rules](delegation.md#when-the-stages-disagree). A layer nothing calls yet is not
   submitted alone: build the reachable layer on top and review them together. Freeze the stack
   while a reviewer reads it.
5. Fix what the walk and review found, in one correction round by default. A few lines and a test
   the orchestrator does inline; a larger round goes back to the builder. The round re-runs the
   gate.

If a criterion depends on a later layer, ship what is reachable now and report the rest under
`Deferred to #<issue>`.

### The walk

The orchestrator does this itself because only it has the browser. Start the app from the
layer's worktree on a spare port (`npm run dev -- --port <port> --strictPort`), record the port in
the ledger, and with the browser tool:

- check every acceptance criterion a player can see, on the real screen;
- play the game through to each ending (win, lose, draw where it applies);
- play once with the keyboard only;
- check a phone-sized viewport and a reduce-motion setting;
- read the copy as an 8-year-old would: short words, no jargon, nothing scary, the in-game names
  and themes from the issue's Notes.

Put what was walked, and anything that could not be, in the PR's `## Verification` section. Stop
the dev server when the walk is done.

## 5. Stack, submit and land

**Commits.** Plain, descriptive messages that name the issue (`Add Tic-Tac-Toe win detection (#24)`).
Add the harness's attribution trailer if it has one. Never commit on `main`.

**Stacks.** Use `gh stack` for a chain of dependent layers:

- New: `gh stack init --base main <branch-1>`, commit, then `gh stack add <branch-2>`, and so on.
- Adopting branches: `gh stack init --base main <b1> <b2>`, then `gh stack rebase`.
- Joining a stack already on GitHub: `gh stack checkout <pr-url>` (a URL, because a bare number is
  read as a stack number).

**Submit.** `gh stack submit --auto --open` opens a ready PR for every layer without one; without
`--open` they are drafts, and a draft blocks the stack merge. Then set each PR's title and body
with `gh pr edit <n> --title "<title>" --body-file <file>`. An independent group is a plain
`gh pr create --base main`. Read PR numbers with `gh pr list --head <branch>` rather than parsing
`gh pr create` output.

Titles describe the shipped behavior in a plain sentence ("Tic-Tac-Toe: play against an easy
computer"). Each body has the issue links from [PR links](github.md#pr-links), a short summary and
a `## Verification` section naming what ran and what it said.

**Main moved.** Once no review is reading the stack: `gh stack sync`. On a conflict it restores the
branches and exits non-zero; run `gh stack rebase`, resolve, then `gh stack push`. If it prints
`Sync aborted`, it exited 0 having pushed nothing: `gh stack checkout <pr-url>` and sync again.
Confirm each layer's pushed head (`gh pr view <n> --json headRefOid`) matches the local tip.

**Merge only when every layer being landed is ready.** The ruleset requires a PR and resolved
review threads but does not yet require status checks, so this skill holds the line itself:

- checks are green on each PR's **current** head SHA, or, before CI exists, the local gate passed
  on that exact head and the PR says so;
- `mergeStateStatus` is `CLEAN`;
- every review thread is resolved (read inline comments, not only top-level reviews). A `BLOCKED`
  state with no failing check usually means an open thread.

Then:

```bash
gh stack merge --squash --yes      # a stack
gh stack sync --prune
gh pr merge <n> --squash           # an independent PR
```

To land the lower part of a stack: `gh stack merge <pr> --squash --yes` with the highest layer to
land, then `gh stack sync` and wait for CI on the rebased heads.

**Never, on a stacked branch:** `gh pr merge` (it merges into the parent branch, not `main`),
`gh pr update-branch`, a plain `git rebase origin/main`, `--delete-branch`, or GitHub's
"Rebase stack" button. A PR whose base is another feature branch but is not in a native stack
is closed when its base branch is deleted, so link it with `gh stack link` or do not create it.

Never pass `--admin`. Wait until GitHub shows `MERGED` before step 6.

## Parallel work

- Independent groups (different games, Amplify vs a game) may build at once, each in its own
  worktree with its own builder and dev-server port. Do not run two builders that both change
  `package.json` unless they are stacked.
- Dispatch subagents from the repository root at their stage's model and effort, and confirm each
  produced work before calling it running.
- Give every agent a time limit of about twice its stage's usual time. The Agent tool takes no
  timeout, so arm a `Monitor` or scheduled check when dispatching.
- Use unnamed agents for one-shot work (a lens, a deep dive) and stop each once it delivers.
- A port-in-use failure under parallel suites is contention, not a regression: rerun that test
  alone before believing it.

## Delivery invariants

- Never widen an issue's scope to make it feel complete. File the rest.
- Never promote a deferred review finding into the layer in flight when it costs another CI round.
- Never rewrite a branch (rebase, amend, reset) while a suite or review runs on it.
- Never trust `gh stack sync`'s exit status as proof that it pushed.
- Never commit `node_modules/`, `dist/`, coverage output or Playwright reports.
