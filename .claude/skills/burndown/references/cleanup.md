# Cleanup pass

Read this at run start (the ledger), at closeout, and whenever the run stops early. It tears down
what this run made without asking, then counts what earlier runs left behind and asks the owner
which of that to remove.

A burndown makes worktrees, branches, dev servers, monitors and delegated CLI runs. None removes
itself, and the next run cannot tell an orphan from a sibling's live work without the ledger.

## The run ledger

Start `ledger.txt` in the session scratchpad before the first write, one line per thing created,
written when it is created:

```text
worktree  .claude/worktrees/<name>  <branch or detached>  <purpose>
branch    <name>                    <PR number once opened>
port      <port>                    <what listens: vite dev server, preview, playwright>
pid       <pid>                     <command>  <how it stops>
monitor   <task id>                 <what it watches>
```

Record a delegated Codex or AGY run by the pid its wrapper prints and a `nohup` job by `$!`.
Worktree names repeat across runs, so the ledger, not the name, is what proves this run made it.

## 1. Tear down this run's own artifacts

No question needed.

- **Processes first.** Stop each ledger pid with `kill -TERM`, wait, confirm with `kill -0`. Stop
  monitors with their task stop. After a capped kill, run
  [`sweep.sh`](../scripts/sweep.sh) on the worktree with `--dry-run` first, then for real. Check
  the recorded port is free (`lsof -nP -iTCP:<port> -sTCP:LISTEN`); Vite and Playwright servers can
  outlive their parent.
- **Worktrees, then branches.** `git worktree remove` each clean ledger worktree. If it refuses,
  list its untracked files and use `--force` only when all of them are disposable (`node_modules`,
  build output). Delete a branch only when `gh pr view <branch> --json state` says `MERGED`:
  squash merges leave the branch's commits off `main`, so `git branch -d` refuses and the PR state
  is the check.
- `git worktree prune`, and `gh stack sync --prune` from a stack worktree before removing it.

## 2. Census what else is left

| Category | How to find it | Exclude |
|---|---|---|
| Older worktrees | `git worktree list --porcelain`, those under `.claude/worktrees/` not in the ledger | the main checkout, anything in the ledger |
| Merged branches | local branches with no worktree whose PR is `MERGED` | branches with no PR or an open one: report them with `git rev-list --count origin/main..<b>` |
| Orphaned processes | `ps -axo pid,ppid,%cpu,etime,command` with ppid 1, at least an hour old, matching `node`, `vite`, `vitest`, `playwright`, `codex exec` or `agy` | anything you cannot name, system services, editor and browser helpers |
| Stray listeners | `lsof -nP -iTCP -sTCP:LISTEN` for `node` | any port a live session owns |
| Old scratch | earlier sessions' scratch directories older than a week | the current scratchpad, and any holding an unread hand-back |

## 3. Check each candidate is safe to remove

- A worktree is clean (`git status --porcelain --untracked-files=no` prints nothing) and no live
  Claude, Codex or AGY session works inside it.
- A branch has a `MERGED` PR. Never delete one ahead of `main` without one.
- A process is named by its command, working directory and age. TERM first; KILL only after a
  TERM that did not take.
- Never touch `git stash`, another author's branch, or a process you cannot name.

## 4. Ask the owner

Ask once, after this run's own teardown, one question per category that has candidates, with the
counts in the question and the recommendation first:

| Category | Options |
|---|---|
| Older worktrees | Remove the clean ones (Recommended) · Remove only those whose branch merged · Keep them |
| Merged branches | Delete them (Recommended) · Keep them |
| Orphaned processes | Stop the named ones (Recommended) · Show me each first · Leave them |
| Stray listeners | Stop them (Recommended) · Leave them |
| Old scratch | Remove those older than a week · Keep them (Recommended) |

## 5. Report

Say what was removed by category and count, what was kept and why, and what the owner chose to
keep. Run `git worktree list` and the process check once more and quote what remains.
