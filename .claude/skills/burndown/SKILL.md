---
name: burndown
description: Use when burning down Boardwalk work on GitHub (a single issue, an issue list or search, a milestone such as "Tic-Tac-Toe 1: Game rules", or a whole GitHub Project such as "Boardwalk: Tic-Tac-Toe"); also when planning how to group and stack that work, or when the session should coordinate and delegate it to Codex and Antigravity.
---

# burndown

Plan a bounded scope of GitHub issues in `gcko/boardwalk`, group them, build and review stacked
or independent PRs, land them on `main` through pull requests, and reconcile every issue, its
milestone and its Project card. GitHub is the only tracker: issues, milestones, Projects and native
dependencies hold all planning state.

## Select the scope

| Input | Scope |
|---|---|
| `https://github.com/gcko/boardwalk/issues/N`, `gcko/boardwalk#N` or `#N` | One issue; with native sub-issues, its whole tree |
| `https://github.com/gcko/boardwalk/milestone/N` or an exact milestone title (`"Connect-4 2: Playable"`) | Every issue in that milestone |
| `https://github.com/users/gcko/projects/N` or a Project title (`"Boardwalk: Hangman"`) | Every `gcko/boardwalk` issue on that Project, planned milestone by milestone |
| Several references (`#12 #15`, one URL per line) | Exactly those issues |
| `https://github.com/gcko/boardwalk/issues?q=...` or `--issues "<qualifiers>"` | The issues that search returns, frozen at plan time |

A bare number is an issue number, never a milestone or Project number. A milestone or Project
title must match exactly; ask on zero or several matches. Confirm the checkout's `origin` is
`gcko/boardwalk` before building. A failed or denied read is reported, never treated as an empty
scope. Load [GitHub tracker rules](references/github.md) once the scope is known.

## Invocation

- `burndown <scope>`: plan, present model recommendations, wait for plan and model approval, then
  build, land and reconcile until the scope is burned down or blocked.
- `--plan`: read and print the plan, then stop. No GitHub or git writes, no claims, no builds,
  no subagents.
- `--merge`: pre-approve the printed plan and its merges. Still print the plan before any write.
- `--models recommended`, or `--models plan=<model>:<effort>,build=...,review=...`: answer the
  stage model questions up front.
- `--delegate`: this session coordinates; Codex and Antigravity (AGY) run the plan, build and
  review stages. Asking in your own words ("coordinate and delegate to Codex and agy") is the same.

```text
burndown "Boardwalk: Web App Foundation" --plan
burndown "Tic-Tac-Toe 1: Game rules" --merge --models recommended
burndown https://github.com/gcko/boardwalk/milestone/7 --delegate
burndown #24 #25 #26
burndown --issues "label:accessibility is:open" --plan
```

## Load only the current stage

| When | Read |
|---|---|
| Planning and understanding issues (steps 1 to 3) | [Planning](references/planning.md) |
| An approved group is ready to build (steps 4 and 5) | [Delivery](references/delivery.md) |
| After each landing and at closeout (steps 6 and 7) | [Reconciliation](references/reconciliation.md) |
| Run start (the ledger), closeout, and any stop | [Cleanup](references/cleanup.md) |
| `--delegate`, or when applying review tiers | [Delegation and review](references/delegation.md) |

Do not preload every reference. In the stage files, "scope" means whatever was selected above and
"container" means its milestone, parent issue or Project.

## Repository facts

- **`main` is protected** by the "Protect main" ruleset: every change lands through a pull
  request, no direct pushes, no force pushes, all review threads resolved before merge, and nobody
  can bypass it. Never commit to `main`; never weaken the ruleset to get a change through.
- **Merging** is `--squash`. Merged head branches are deleted on GitHub automatically. There is no
  merge queue and branches need not be up to date to merge.
- **SHA-256 object format.** Commit IDs are 64 characters. Any tool or script that assumes 40 is
  a bug to report, not to work around silently.
- **The gate is `package.json`.** Run every one of `lint`, `typecheck`, `test`, `build` and
  `test:e2e` that `npm run` lists. Before the scaffold lands (#1 to #4) there is no gate and no CI;
  say so in the PR rather than implying checks ran.
- **Issue shape.** Every issue has Summary, In scope, Out of scope, Acceptance criteria and,
  where relevant, Blocked by and Notes. **Out of scope is a hard boundary.** This repository is a
  live demo for Compass, which compares what an agent was asked to do with what it did; staying
  inside the issue's stated scope is part of the deliverable.
- **Audience.** Players are 8 and up. Keep copy plain and friendly, keep imagery gentle (the
  in-game names and themes in each issue's Notes are requirements), and never add anything that
  collects personal data.

## What "burned down" means

A scope is burned down only when a final refetch shows every issue in it closed: implemented with
its change on `origin/main`, or closed as not planned or duplicate with the reason in a comment.
That count includes discoveries this run filed into the scope. Before claiming completion, refetch
and confirm nothing is open; otherwise keep going, or stop and name each open issue and why.
Moving an issue out of the scope so it reads complete needs the owner's approval.

## Authorization and stop rules

Plan approval authorizes its merges, listed repairs, Project field updates and planned issue
corrections. Approval and `--merge` also cover discoveries caused by this work within the
estimate, a small fix riding an open layer, and issues moving later because of blockers. New
product scope, a changed review tier or a reordered stack needs fresh approval. Neither answers a
decision issue or authorizes pushing to another author's PR branch.

Stop and ask when full-adversarial review says NO-GO, a second correction round has no named
regression, CI is red twice on the same head after a local green, the plan changes beyond its
authorization, a stage model keeps failing, or the run exceeds its estimate by half.

On stopping, report every GitHub and git write, and every branch, worktree, PR, dev server and
subagent this run started, then run the [cleanup pass](references/cleanup.md).

## Prerequisites

Authenticated `gh` with `repo` and `project` scopes. `superpowers:test-driven-development` and
`sync-docs` for building. `gh stack` v0.3.0 or later for stacked delivery. A browser tool
(Claude in Chrome, Chrome DevTools or Playwright) for walking UI changes; without one, say which
walks did not run. `codex` and `agy` only under `--delegate`.
