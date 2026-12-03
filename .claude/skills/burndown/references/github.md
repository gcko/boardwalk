# GitHub tracker rules

All issues, discoveries, receipts and scope updates stay in `gcko/boardwalk` and its Projects.
Use `gh` and `gh api`. REST relationship writes (sub-issues, dependencies) take the issue's numeric
API `id`, not its number.

## How Boardwalk is organized

| Object | Role |
|---|---|
| GitHub Project (`Boardwalk: <workstream>`, owner `gcko`) | One per workstream. Holds the issues, the `Status` field (Todo, In Progress, Done) and the `Size` field (S, M, L). |
| Milestone (`<Workstream> <n>: <phase>`) | A phase inside one workstream. Milestones belong to the repository, so the title carries the workstream name. |
| Issue | One agent-sized unit of work, one PR. |
| Native "blocked by" dependency | The only source of ordering. Cross-workstream edges are normal (every game waits on the foundation). |
| Labels | `area: foundation`, `area: amplify`, `game: <name>`, plus `testing`, `infra`, `design`, `spike`, `accessibility`, `documentation`, `good first issue`. |

Project built-in workflows move an added item to Todo and a closed item to Done. Nothing moves an
issue to In Progress; this skill does, at the work claim.

## Load

Page every collection to exhaustion and keep closed issues in the inventory.

```bash
# Milestone (state=all, oldest first; drop pull requests from the issues endpoint)
gh api --paginate 'repos/gcko/boardwalk/issues?milestone=<number>&state=all&sort=created&direction=asc&per_page=100' \
  --jq '.[] | select(.pull_request|not) | [.number, .state, .title] | @tsv'

# Project: its issue items, with Status, Size and milestone
gh project item-list <project-number> --owner gcko --limit 500 --format json \
  --jq '.items[] | select(.content.type=="Issue") | [.content.number, .status, .size, .milestone.title, .title] | @tsv'

# Native dependencies of one issue
gh api repos/gcko/boardwalk/issues/<n>/dependencies/blocked_by --jq '.[] | [.number, .state, .title] | @tsv'

# Search scope (cap 1,000 results; a larger result is not a scope)
gh api --method GET --paginate search/issues -f q='repo:gcko/boardwalk is:issue <qualifiers>' -f per_page=100 \
  --jq '.items[] | [.number, .state, .title] | @tsv'
```

A Project scope is planned milestone by milestone, in milestone order; items with no milestone
are listed separately and need the owner to place them. An issue-list or search scope is frozen
by number in the plan. A listed issue with native sub-issues expands to its tree.

For each issue in scope, read the body, every comment, labels, state and `state_reason`, native
parent and children, `blocked_by` and `blocking`, linked PRs, and its Project `Status` and `Size`.

- `open` is unfinished. `closed` with `not_planned` is waived, not shipped. `closed/completed`
  counts as delivered only with evidence its change reached `origin/main`, or, for a `spike`, a
  findings comment or decision record.
- A blocker outside the scope is fetched for status only; it adds no work.
- Look for work already in flight: linked PRs, branches named for the issue, `git worktree list`.
  Never open a competing PR. Another author's open PR is theirs; pushing to it needs the owner's
  explicit yes, even under `--merge`.
- Record stale milestone descriptions, wrong `Status` values, missing `Size` values and premature
  closures as **repairs** for the plan.

## Understand

Read the issue's Notes and its milestone description before building. The issue's **In scope**,
**Out of scope** and **Acceptance criteria** sections are the contract. Anything the work needs
that is outside **In scope** is a discovery or a decision, never a silent extension.

At work start, post one short work claim comment (who is implementing, the branch, the PR once it
exists), reuse it on retries, and set the Project `Status` to In Progress:

```bash
P=<project-number>
PID=$(gh project view $P --owner gcko --format json --jq .id)
ITEM=$(gh project item-list $P --owner gcko --limit 500 --format json --jq ".items[] | select(.content.number==<n>) | .id")
FIELD=$(gh project field-list $P --owner gcko --format json --jq '.fields[] | select(.name=="Status") | .id')
OPT=$(gh project field-list $P --owner gcko --format json --jq '.fields[] | select(.name=="Status") | .options[] | select(.name=="In Progress") | .id')
gh project item-edit --id "$ITEM" --project-id "$PID" --field-id "$FIELD" --single-select-option-id "$OPT"
```

Read the value back. Do not invent labels, fields or workflow states.

## PR links

A PR that finishes an issue says `Closes #N`, one line per issue. A partial layer says
`Part of #N` with no closing keyword. Closing keywords act only on PRs that merge into `main`;
stacked layers that target another branch need explicit reconciliation after the stack lands.
Always read the issue state back instead of assuming automation closed it.

## Reconcile

Once the change is confirmed on `origin/main`, per issue in dependency order:

1. Verify each acceptance criterion against what merged. Close the issue as completed if the PR
   did not. Keep a partially delivered issue open with a comment naming what remains.
2. Confirm the Project `Status` reads Done (the built-in workflow sets it on close); set it if not.
3. Post one receipt comment: criteria delivered, PR and merge commit, checks that ran, anything
   deferred and the issue it was filed as. Update the run's existing receipt on retries.
4. Re-read the issues this one was blocking and name the newly unblocked ones.
5. Keep dependency edges as history; do not delete an edge because its blocker closed.

## Discoveries

A defect this work introduced, or a finding a review deferred, becomes a new issue in the same
milestone with the same issue shape and the workstream's labels, added to the same Project with a
`Size`, and linked with native dependencies where it blocks something. A defect that predates the
work is filed with no milestone and named in the report. For an issue-list scope, add the new
issue to the frozen list.

## Finish

Refetch membership and states. Close a milestone only when every issue in it is closed and its
description's purpose is met; replace any remaining-work notes in the description with a one-line
completion note. A Project is never closed by this skill. A single-issue run closes only that
issue. Post a final summary comment on a parent issue, if the scope had one.

## API references

- [Sub-issues](https://docs.github.com/en/rest/issues/sub-issues)
- [Issue dependencies](https://docs.github.com/en/rest/issues/issue-dependencies)
- [Milestones](https://docs.github.com/en/rest/issues/milestones)
- [Projects with the CLI](https://cli.github.com/manual/gh_project)
- [Closing keywords](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue)
