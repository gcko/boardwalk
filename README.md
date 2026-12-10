# Boardwalk

**A seaside arcade of simple, friendly games for players aged 8 and up.**

Stroll down the boardwalk and pick a game. Every game is quick to learn, short to play and kind
when you lose. There are no accounts, no ads and no personal information: just open the page and play.

## The games

| Game | What you do | Status |
| --- | --- | --- |
| **Tic-Tac-Toe** | Get three in a row on a 3x3 grid, against a friend or the computer. | Coming soon |
| **Crab Dig** | Dig up the beach using number clues, without waking the sleepy crabs. | Coming soon |
| **Four in a Row** | Drop discs into the grid and line up four before your opponent does. | Coming soon |
| **Sandcastle Words** | Guess the hidden word before the waves wash your sandcastle away. | Coming soon |

### What every game promises

- **Easy to learn:** rules fit in a few short sentences, with a "How to play" panel on every game.
- **Gentle:** nothing scary, and losing is funny rather than upsetting.
- **Playable by everyone:** works with mouse, touch or keyboard, reads well on a screen reader,
  and respects "reduce motion" settings.
- **Private:** nobody signs up, and no personal information is collected.
- **Remembers your settings:** the Settings menu at the top of every page has a Sound switch and a
  Less motion switch for the games to follow. Less motion starts out matching your device. Your
  choices are saved on this device only.

## Developer setup

Boardwalk is a [React](https://react.dev/) and TypeScript app built with [Vite](https://vite.dev/).

You need:

- Node.js 26. The version is pinned in `.nvmrc` and in `package.json` `engines`. With
  [nvm](https://github.com/nvm-sh/nvm), run `nvm use` in the repository to switch to it.
- Git 2.29 or newer, because this repository uses SHA-256 object IDs.

Install the dependencies, then start the development server:

```bash
npm ci
npm run dev
```

Open the address it prints (usually <http://localhost:5173>). The page reloads as you edit files
under `src/`.

`npm run dev` also serves a demo of the shared game frame at `/dev/game-shell`; it is left out of
production builds.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server with hot reload. |
| `npm run build` | Type-checks the project, then builds the production site into `dist/`. |
| `npm run preview` | Serves the `dist/` build locally, so you can check it before it ships. |
| `npm run typecheck` | Type-checks the project in strict mode without building it. |
| `npm run lint` | Checks the code with ESLint, including accessibility rules for JSX. Any warning fails it. |
| `npm run format` | Runs Prettier. Add `-- --check` to see which files need formatting, or `-- --write` to fix them. |
| `npm test` | Runs the tests once with Vitest. |
| `npm run test:coverage` | Runs the tests once and writes a coverage report to `coverage/`. |

GitHub Actions runs `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` on every
pull request and on every push to `main`, using the Node version in `.nvmrc`. The workflow is
[`.github/workflows/ci.yml`](.github/workflows/ci.yml).

---

## Why this repository exists

Behind the arcade, Boardwalk is a **demo test bed for
[Compass](https://spacedock.md/products/compass/)**, which shows what coding agents are working on and
compares their work with the goal they were given. Boardwalk gives live audiences a realistic,
easy-to-follow project to watch agents work on.

The games are deliberately small and familiar, so an audience can spend its attention on the agents
and what Compass shows about them rather than on the product. The work is planned the way a real team
would plan it:

- **GitHub Projects**, one per workstream:
  [Web App Foundation](https://github.com/users/gcko/projects/5),
  [AWS Amplify](https://github.com/users/gcko/projects/6),
  [Tic-Tac-Toe](https://github.com/users/gcko/projects/7),
  [Minesweeper](https://github.com/users/gcko/projects/8),
  [Connect-4](https://github.com/users/gcko/projects/9) and
  [Hangman](https://github.com/users/gcko/projects/10).
- **[Milestones](https://github.com/gcko/boardwalk/milestones)** that break each project into
  phases, for example rules, then playable, then polish.
- **[Issues](https://github.com/gcko/boardwalk/issues)** each sized for one agent session, with explicit
  *in scope*, *out of scope* and *acceptance criteria* sections. A clear goal makes it easy to see
  in Compass when an agent's work drifts from what was asked.
- **"Blocked by" dependencies** between issues, so a game can't start before the shared game shell exists.

Project names use the familiar game names. The games themselves use their own names and art, which
keeps them kid-friendly (no mines or gallows) and avoids trademarked titles.

<!-- docs-synced-through: 0d52457 (2026-12-03) -->
