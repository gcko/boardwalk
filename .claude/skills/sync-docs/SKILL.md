---
name: sync-docs
description: Use when reconciling Boardwalk's Markdown docs with the code before opening a pull request, at the end of a multi-issue burndown, or whenever the docs may be stale.
---

# sync-docs

Keep Boardwalk's docs true to the code and free of bloat. This is a **docs-only** pass: it
changes Markdown and nothing else. Each run diffs and reconciles; it does not rewrite.

## Hard boundaries

- **Markdown only.** Never edit source, `package.json`, config, workflows or tests, even to make a
  doc claim true. If the doc is right and the code is wrong, report it. The one exception is a
  code comment that points at a doc you renamed or deleted.
- **Never commit to `main`.** It is protected; every change goes through a pull request.
- **Respect the exclusion list** below.
- **Tracker text is not this skill's job.** Milestone descriptions, Project READMEs and issue
  bodies belong to the `burndown` skill. This skill only keeps the README's links to them working.

## When to run

- **Before opening a PR**, on that PR's branch, scoped to what the branch changed. The doc updates
  ride in the same PR.
- **At the end of a multi-issue burndown**, from `main`, as its own docs PR that advances the
  `docs-synced-through` marker.
- Periodically, as a full reconcile.

## Doc ownership map

One fact, one owner. Other docs link to the owner rather than restating it. Add a row when a new
doc lands; rows marked *planned* do not exist yet and name the issue that creates them.

| File | Owns | Rules |
|---|---|---|
| `README.md` | Two audiences, in this order. **For players and parents**: what Boardwalk is, the games table, what every game promises, and getting started. **Why this repository exists**: the Compass demo purpose and links to the GitHub Projects, milestones and issues. | Keep the player section plain enough for a parent to read aloud. The games table matches the game registry (below). The Project links match `gh project list`. Getting started matches `package.json` scripts and `.nvmrc` once they exist. Carries the `docs-synced-through` marker as its last line. |
| `.claude/skills/*/SKILL.md` and their `references/` | Repository development skills, including this one. | `.claude/skills/` is canonical; each `.agents/skills/<name>` is a relative symlink to it so Codex reads the same body. Each skill keeps its own `agents/openai.yaml`. |
| `docs/accessibility.md` | *Planned, #10.* The checklist every game must meet. | Games link to it; they do not restate it. |
| `docs/theme.md` | *Planned, #9.* Design tokens and base components. | Reconcile token names against the CSS custom properties. |
| `docs/adding-a-game.md` | *Planned, #13.* How to add a game, step by step. | Every step and path must match the repository; run the steps before writing them down. |
| `docs/decisions/NNNN-*.md` | *Planned, #14 onward.* Decision records: the choice, the alternatives rejected and why. | Never delete a rejected alternative because it describes code that does not exist; that is what it is for. |
| `docs/privacy.md` | *Planned, #19.* What Boardwalk does and does not collect. | Must match the Amplify data models exactly. Any new field that could identify a player is a privacy bug to report, not to document. |
| `docs/runbook.md` | *Planned, #23.* Deploy, roll back, tear down. | Commands must have been run before they are written down. |
| `docs/plans/*.md` | Transient plans for unshipped work. | Once the work ships, move the durable *what* into the owning doc and the *why* into a decision record, then delete the plan. |

## Markdown that is not documentation

Never reconcile these:

| Path | Why |
|---|---|
| `node_modules/`, `dist/`, `coverage/`, `playwright-report/`, `test-results/` | Dependencies and generated output. |
| Markdown under `**/__tests__/**`, `**/*.test.*` fixtures, or `tests/fixtures/` | Test input; its content may be asserted on. |
| `public/sounds/CREDITS.md` (*planned, #11*) | Licence attribution for sound files. Edit only alongside the sounds it lists. |
| `LICENSE`, `CODE_OF_CONDUCT.md` (if added) | Legal or verbatim upstream text. |
| `.github/ISSUE_TEMPLATE/*`, `.github/PULL_REQUEST_TEMPLATE.md` (if added) | Read by GitHub by path; keep their structure. |

Before editing a Markdown file not listed anywhere above, check it is tracked
(`git ls-files --error-unmatch <file>`) and that no program reads it (`grep -rn "<basename>"`
across `*.ts`, `*.tsx`, `*.js`, `*.json`, `*.yml`). When unsure, leave it alone and list it under
`Unresolved:`.

## Extract the code truth

Run from the repository root. Each line degrades quietly while its file does not exist yet.

```bash
# Scripts, Node version and package manager the docs must match
[ -f package.json ] && npm pkg get scripts engines
[ -f .nvmrc ] && cat .nvmrc
# Games and their status: the README games table must match these entries
[ -f src/games/registry.ts ] && grep -nE "slug|title|tagline|status" src/games/registry.ts
# Routes the app serves
grep -rnE "path: ?['\"]" src --include='*.tsx' --include='*.ts' 2>/dev/null
# What CI actually runs
ls .github/workflows/*.yml 2>/dev/null && grep -nE 'run: ' .github/workflows/*.yml
# The Projects the README links to
gh project list --owner gcko --format json --jq '.projects[] | select(.title|startswith("Boardwalk")) | "\(.number) \(.title) public=\(.public)"'
```

Cross-check every count and name a doc states: number of games, game names, script names, Node
version, Project names and numbers.

## Procedure

1. **Scope the diff.** Read the marker on the README's last line and list what changed since:
   ```bash
   MARKER=$(grep -oE 'docs-synced-through: [0-9a-f]+' README.md | awk '{print $2}')
   git log --oneline "${MARKER:-origin/main}..HEAD"
   git log --stat "${MARKER:-origin/main}..HEAD" -- . ':!*.md'
   ```
   On a PR branch, `origin/main..HEAD` is the scope. If the marker is missing, say so in the report.
2. **Reconcile each owned doc against the code truth.** Build the list of edits before making any.
   Prune as you go: collapse a fact repeated across docs to its owner plus a link, and delete
   shipped TODOs and caveats that no longer apply. Keep honest notes about known gaps.
3. **Check the command lists agree.** The README's getting-started commands, `package.json`
   scripts and the CI workflow must not drift apart. Run any command you document for the first
   time.
4. **Retire shipped plans** from `docs/plans/`, judged by the code, not the plan's own status line.
5. **Fix cross-references** after any rename or deletion:
   `grep -rn --exclude-dir={.git,node_modules,dist} -e '<old-path>' .`
6. **Apply the voice and tone standard** to every human-facing doc this pass edited.
7. **Stamp the marker only on a standalone run from `main`.** A feature branch leaves it alone.
   Stamp the `origin/main` commit the docs branch is based on, not the branch head, because squash
   merges orphan branch commits:
   ```bash
   echo "<!-- docs-synced-through: $(git rev-parse --short "$(git merge-base origin/main HEAD)") ($(date +%Y-%m-%d)) -->"
   ```
8. **Verify.**
   ```bash
   # a. Nothing but Markdown changed (comment-only repoints from step 5 are the exception)
   git status --porcelain -uall | awk '{print $NF}' | grep -vE '\.md$'
   # b. Every relative link in tracked Markdown resolves to a file (code blocks and spans skipped)
   for f in $(git ls-files '*.md'); do
     awk '/^ *```/ { fence = !fence; next } !fence' "$f" | sed 's/`[^`]*`//g' |
       grep -oE '\]\([^)]+\)' | sed -E 's/^\]\(//; s/\)$//; s/#.*//' | grep -vE '^([a-z]+:|$)' |
       while read -r l; do
         [ -e "$(dirname "$f")/$l" ] || echo "$f: broken link $l"
       done
   done
   # c. Tone: no em dashes, en dashes or curly quotes outside inline code
   for f in $(git ls-files '*.md' ':!.claude/**' ':!.agents/**'); do
     sed 's/`[^`]*`//g' "$f" | grep -n '—\|–\|[“”‘’]' | sed "s|^|$f:|"
   done
   ```
   Each check prints nothing when clean. On a standalone run you are the PR author, so also run
   the project gate (`lint`, `typecheck`, `test`, `build` from `package.json`) before opening it.
9. **Commit in the right place, then report.** Stage explicitly (`git add -- '*.md'`) because new
   docs are untracked. On a PR branch, commit onto that branch. On a standalone run, create a
   `docs/<topic>` branch, commit and open a PR. End with one line:
   `Added: ... | Corrected: ... | Retired: ... | Unresolved: ...`, plus the new marker if stamped.

## Voice and tone

The human-facing docs (`README.md` and everything under `docs/`) are written for people. Skill
files are agent instructions; leave their voice alone.

- No em dashes, en dashes or curly quotes. Use a period, comma, colon or parentheses.
- Sentence case in headings.
- No mechanical boldface: do not bold the first words of every list item.
- Prefer `is`, `are` and `has` over "serves as", "features" or "boasts".
- Cut filler words: crucial, pivotal, seamless, robust, leverage, delve, showcase, testament.
- No tacked-on clauses for depth ("..., ensuring a great experience").
- No upbeat closers. End on the last concrete fact.
- The player-facing README section is read by parents and children: short sentences, everyday
  words, nothing scary.

Keep every fact while changing the shape; never drop one to make a sentence flow.

## When not to change something

- A note recording a known gap or accepted trade-off, unless the code it describes changed.
- A decision record's rejected alternatives.
- Anything in the exclusion table, or any file whose role you are unsure of.
