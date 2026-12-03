# Plan and understand the work

Steps 1 and 2 are read-only. Under `--plan`, stop after step 2.

## 1. Load the scope

Use [GitHub tracker rules, Load](github.md#load) to enumerate the scope, classify states, read
dependencies and find work in flight. Keep outside blockers visible without adding them to the
work list. Report unavailable reads rather than inventing an empty result.

Unless the run is `--plan`, start the [run ledger](cleanup.md#the-run-ledger) before the first
write and add a line for every worktree, branch, port, process and monitor as it is created.

## 2. Plan: group, order, estimate, choose models

**Tag each open issue.**

- **Surface.** Where its change lands. Boardwalk's conflict surfaces are:
  - *shared foundation*: `package.json` and `package-lock.json`, root config (`vite`, `tsconfig`,
    ESLint, Prettier, Vitest, Playwright), `src/App*`, routing, `src/games/registry.ts`, the
    GameShell, theme tokens and base components;
  - *one game*: `src/games/<slug>/` for that game only;
  - *Amplify*: `amplify/`, `amplify.yml`, hosting config;
  - *CI*: `.github/workflows/`;
  - *docs only*: Markdown.
- **Review tier.**
  - *Self-verify*: docs-only, tests-only, or tooling config with no runtime behavior.
  - *Full adversarial*: anything touching guest auth, Amplify Data, IAM, security headers or CSP,
    data sent off the device, or a game's handling of anything a child types. Privacy is the
    product's promise to parents.
  - *Standard*: everything else.
  Spend review depth on the layer that makes behavior reachable (the one that adds the route,
  the registry entry or the button), reviewing the layers beneath it in the same pass.
- **Estimate** from the Project `Size` field: S 2, M 3, L 5. Mark any size you inferred.
- **Kind.** A `spike` issue is research: no layer, it closes on findings or a decision record.
  An issue that asks a question the owner must answer is a decision issue: recommend an answer
  and stop for the ruling on that issue and its dependents only.

**Group.** One PR per conflict surface, not one per issue. Issues share a PR when they change the
same surface, no issue outside the group sits on a `blocked by` path between them, they share a
review tier, and their sizes sum to 7 points or less. Code that nothing calls yet groups with the
issue that makes it reachable, reviewed at the higher tier.

**Arrange.**

- Within one game, issues usually form a chain (rules, then board, then polish). A chain that must
  land in order is a native stack (`gh stack`), one layer per group.
- Different games touch disjoint folders and are independent PRs that can be built in parallel,
  apart from their one-line registry entry, which rebases trivially.
- Only one in-flight group may change `package.json` or `package-lock.json` at a time unless the
  groups are stacked. Lockfile conflicts are the most common collision in a fresh React repo.
- Shared-foundation groups go first, and in a stack if they depend on each other.
- Order: unblocked work on the longest size-weighted `blocked by` path first, then smaller first.
  Each game's "how-to-play and end-to-end test" issue runs last for that game.

**Estimate the run** in wall clock and tokens, at the chosen models.

**Choose a model and effort for each stage.**

| Stage | What runs there | Default | Step up | Step down |
|---|---|---|---|---|
| Plan | the deep dive, a decision issue's recommendation | Sonnet · medium | Opus · high for a decision issue or a full-adversarial issue | Sonnet · low when every issue is S and self-verify |
| Build | failing test, code, gate, `sync-docs`, fix rounds | Sonnet · medium | Sonnet · high for a shared-foundation group of L; Opus · high for full adversarial | Haiku · medium for a self-verify S that changes prose or tests only |
| Review | the lenses and, for full adversarial, the arbiter | lenses Sonnet · medium | Opus · high for full adversarial | none: self-verify has no reviewer, and Haiku never reviews |

Check the harness's available models before recommending names, and map to equivalents if these
families are missing. Record each answer as a rule keyed on tier, size and surface so later
groups inherit it. Never recommend `xhigh` or `max` unless asked. Under `--delegate`, map the same
table onto Codex and AGY as [delegation](delegation.md#choose-the-models-at-run-time) describes.

Ask the stage questions together with the plan: in Claude Code, one structured question per
stage with the recommendation first and marked `(Recommended)`, plus a plan-approval question when
the run waits for a yes. Skip stages `--models` answered. Under `--plan`, print the
recommendations and ask nothing.

Every stage subagent gets the chosen model and effort (the Agent tool's `model` and `effort`).
Forked subagents ignore those overrides, so do not fork stage work.

**Print the plan** as one block: a table of groups (issues, surface, tier, size, stack position
or independent, base branch), the repairs, issues left out and why, the order, the closing
`sync-docs` PR for a multi-issue scope, the estimate, and the model per stage with its reason.
With `--plan`, stop here. Otherwise wait for approval (or `--merge`) and the model answers, then
do the repairs and read each one back.

## 3. Understand each issue in the group

Dispatch the deep dive at the plan stage's model. It returns a scratchpad analysis named by issue
number: current behavior, the gap, files affected, dependencies, and a concrete approach that
fits inside the issue's **In scope** list. An unresolved architectural choice becomes a decision
issue.

Post the work claim and set Status to In Progress, as
[GitHub tracker rules, Understand](github.md#understand) describes.

For an issue that changes what a player sees, walk the current app first (see
[delivery, the walk](delivery.md#the-walk)) so acceptance criteria are checked against the real
screen, not only the source. If the walk contradicts the issue, correct the issue before writing
code; plan approval covers that write. Anything found that predates the issue is filed.

Next: after approval and understanding, read [delivery](delivery.md).
