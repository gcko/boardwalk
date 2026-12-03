---
name: compass-plan-board
description: Use when putting a Boardwalk GitHub Project (such as "Boardwalk: Tic-Tac-Toe") on the Compass plan board, or adding another one to it. Resolves the Project, then hands the setup to Compass's own plan-board procedure.
---

# compass-plan-board

An entry point, not an implementation. This skill finds the Boardwalk GitHub Project you mean and
gathers the facts Compass will ask for, then hands the work to **Compass's own setup procedure**.
Compass owns the settings format, where the file lives, what it refuses, diagnosis and the
optional session summary. When this skill and Compass disagree, Compass wins.

```text
/compass-plan-board "Tic-Tac-Toe"
/compass-plan-board https://github.com/users/gcko/projects/5
/compass-plan-board 7 8 9 10
```

## 1. Pick the Project

Take a number, a Project URL or a title (`"Boardwalk: Hangman"` or just `"Hangman"`). Several
are fine; each becomes its own source. With no argument, list them and ask which:

```bash
python3 -I .claude/skills/compass-plan-board/scripts/resolve-project.py
```

## 2. Resolve it

```bash
python3 -I .claude/skills/compass-plan-board/scripts/resolve-project.py "<ref>"
```

It is read-only and prints the Project's owner, number, Status field ID and options, lane count
by status, milestones, whether your `gh` login has the `project` scope, and a draft tracker entry
taken from the shape in Compass's guide. Stop and report if the login lacks the `project` scope
(`gh auth refresh -s project` fixes it) or if any Status option is unmapped.

## 3. Hand off to Compass

Read Compass's guide live, so the procedure is always the installed product's current one:

```bash
curl -fsSL https://raw.githubusercontent.com/spacedock-dev/compass/main/docs/how-to/05-plan-board.md
```

Follow the setup prompt in its **Let your agent set it up** section as written, including its
rules: show the person `compass-plan.json` before saving it, write no other file, and change
nothing in any repository. Use its **Set up a GitHub plan** section for the Project source.
Supply these answers instead of asking for them:

| Compass asks | Answer for Boardwalk |
|---|---|
| Which sources? | GitHub, `kind: project`, with `owner`, `number`, `status_field` and `words` from step 2. |
| Which project? | The one resolved in step 2. |
| Existing settings? | If `compass-plan.json` already exists in the Compass home, add this entry to its `trackers` list rather than replacing the file. Skip a Project already listed with the same `owner` and `number`. |
| Tracker asks (`ask_labels`)? | Leave them off. Boardwalk has no asks label, and creating one would change the repository. Offer it as a separate step if the person wants a **Waiting on you** list. |
| Linking sessions to lanes? | No `lane_folders` needed. Burndown names branches `<type>/<issue>-<slug>` (for example `feat/24-tic-tac-toe-logic`), and Compass links a session whose branch part starts with the issue number in a `gcko/boardwalk` checkout. Sessions on `main` join no lane, as the guide says. |
| Session summary? | Explain it as the guide does and note that it serves file-based lanes. Turn it on only if the person says yes. |

Anything else the procedure asks, ask the person.

## 4. Verify with Compass

Use Compass's checks, not your own reading of the file:

- Run `--diagnose` with the launcher the running dashboard uses (`spacedock-compass --diagnose`
  for the standalone program; the guide links how to find a plugin's launcher). If the launcher's
  version differs from the installed Compass plugin's, say which one ran.
- Open Plan, check **Sources** for a successful read, and confirm the lane count matches the
  `lanes` count from step 2. Compass picks up the file on its next refresh; Compass does not need
  a restart.
- Ask the person to look at Plan and say whether it looks right.

## 5. Report

What was added to `compass-plan.json` (Project title and number per source), anything Compass
refused and why, whether the summary is on, and the Project URL for each source.
