# Delegation and review

Read this under `--delegate`, or when applying a review tier. Delegation changes **who** runs the
plan, build and review stages, not what those stages require. The point is cost: the orchestrating
session spends its tokens on coordination while Codex and AGY carry the deep dives, builds and
lenses.

## Who does what

| Work | Runs on | Why |
|---|---|---|
| Load, plan, stack and land, reconcile, close (steps 1, 2, 5, 6, 7) | Orchestrator | GitHub writes, `gh stack` and merges need the session's tools and the owner's approvals. |
| The walk | Orchestrator | Only it has the browser. |
| Deep dive (step 3) | Codex at the plan stage setting | Builders start faster with an analysis file ready. |
| Tests, code, gate, `sync-docs`, fix rounds (step 4.1, 4.2, 4.5) | Codex | Long edits with a test loop. |
| Review lenses (step 4.4) | One Codex and one AGY | Two model families find different defects. |
| Full-adversarial arbiter | Codex | It reproduces findings with a shell and the test runner. |
| Small inline fixes | Orchestrator | Faster than a fresh run. |

The orchestrator reads every hand-back, lens report and verdict before acting on it. A delegate's
"done" is a claim to check.

## Choose the models at run time

Model names change, and a remembered name may not exist. Read the live catalogs first:

```bash
codex debug models | python3 -c 'import json,sys
for m in json.load(sys.stdin)["models"]:
    print(m["slug"], [l["effort"] for l in m["supported_reasoning_levels"]], m.get("visibility"))'
grep -E '^model' ~/.codex/config.toml
bash .claude/skills/burndown/scripts/capped.sh 20 agy models
```

Recommend only Codex models with visibility `list`. Codex takes effort separately
(`-c model_reasoning_effort=<level>`); AGY encodes it in the model name. If a requested name is
missing, say so and offer the closest listed one.

| Stage | Default | Full-adversarial group |
|---|---|---|
| Plan | Codex newest general model · medium | Codex · high |
| Build and fix rounds | Codex · medium; high for a shared-foundation group of L | Codex · high |
| Review lenses | one Codex · high and one AGY · high | add a second AGY lens of a different model |
| Arbiter | the fix builder reproduces findings | Codex · high, a different model from the builder |

Never recommend `xhigh`, `max` or `ultra` unless asked.

## Dispatch mechanics

- **Close stdin.** `codex exec` waits for EOF on an open pipe; end every command with `< /dev/null`.
- **Bound every run** with [`capped.sh`](../scripts/capped.sh) at about twice the stage's usual
  time. It kills the whole process group at the deadline and exits 124. After a cap, run the
  [process sweep](cleanup.md#1-tear-down-this-runs-own-artifacts).
- **Loopback.** Codex's `workspace-write` sandbox cannot bind `127.0.0.1`, and Vite, Vitest browser
  mode and Playwright all need it. Give builders and reviewers `--sandbox danger-full-access` and
  confine them by giving each its own worktree, never the main checkout.
- **Codex:**
  `codex exec -m <slug> -c model_reasoning_effort=<level> --sandbox danger-full-access -C <worktree> -o <handback.md> "$(cat <prompt.md>)" < /dev/null > <log> 2>&1`.
  `-o` writes the final message, which is the hand-back.
- **AGY:** put `-p` last, since `agy -p --model X` reads `--model` as the prompt.
  `cd <worktree> && agy --model <variant> --dangerously-skip-permissions --add-dir <probe-dir> -p "$(cat <prompt.md>)" > <report.md>`.
- **No tracker, no Claude skills.** Neither CLI sees GitHub through this session or has Claude's
  skills. Paste the issue's Summary, In scope, Out of scope, Acceptance criteria and Notes into
  the task file. Codex finds repository skills under `.agents/skills/`, so name
  `.agents/skills/sync-docs` by path; write TDD out as steps.
- **One preamble, one task file per layer.** The preamble carries: read the Repository facts in
  `.claude/skills/burndown/SKILL.md`; read the analysis file first; failing test first; run the
  gate; stay inside **In scope**; no push, no PR, no rebase; never touch `main` or the
  `docs-synced-through` marker; the list of files other in-flight builders are editing. Namespace
  every scratch file by layer.
- **Reviewers get detached checkouts.** One detached worktree per lens at the reviewed head, no
  tracked edits, and a probe directory outside the repository. A lens reproduces before it reports.
  [`launch-lenses.sh`](../scripts/launch-lenses.sh) sets up both worktrees and prompts, starts the
  Codex and AGY lenses with separate ports, and registers their PIDs in the ledger and `tasks.tsv`.
- **Fix rounds go back to Codex** with the lens reports, the task file and the analysis.

## Keep the wall clock down

- Keep independent work moving: different games and Amplify can build in parallel. Cap the number
  of concurrent builders to what the machine sustains (start with three) and give each its own
  `npm ci` and port.
- Review a stacked layer on its own diff (`git diff <lower head>..HEAD`) while the lower layer is in
  its fix round.
- Push a lower layer's PR as soon as its verification passes so its CI runs while upper layers
  finish.
- Walk the app while CI runs, after the push.
- Use one watcher per landing (`gh pr checks <n> --watch --interval 90`); overlapping polling loops
  burn the API rate limit.

Run [`status.sh`](../scripts/status.sh) against the run directory. `tasks.tsv` there holds PID,
label, start epoch, typical minutes, max minutes and output path, tab-separated; the board reports
elapsed time, remaining time, and flags a child stuck at high CPU.

There are no measured stage times for this repository yet. Start with caps of 45 minutes for a
build and 25 for a lens, record actuals in the run tally, and replace these numbers with
measurements.

## When the stages disagree

Compare every finding with the base. File pre-existing findings outside the scope with their
evidence.

**Standard review** uses two lenses and one fix round that arbitrates by reproduction: the builder
records confirmed, refuted and pre-existing findings and writes a failing test for each accepted
fix. **Full adversarial** adds the arbiter and its reproducible verdict; a NO-GO triggers the stop
rule. When lenses disagree, the orchestrator states the proposed rule and has the fix builder or
arbiter test it. Attribute a decision to the owner only with their words.

## Reporting

For every delegated run, name the CLI, the model and effort it actually ran with, and its wall
clock. Delegated token spend is not on the session's meter; say so rather than reporting zero.
