# 🧠 Memoroo — Memory Game Suite

A collection of **5 classic memory games** built with **vanilla JavaScript (ES modules)** and **Vite**, designed to be published on **GitHub Pages**. No runtime dependencies — just the browser platform.

## Games

| Game | Description | Difficulty scales by |
|------|-------------|----------------------|
| 🃏 **Classic** | Flip cards two at a time to find matching pairs | Grid size (4×4 → 8×8) |
| 🎵 **Simon Says** | Repeat an ever-growing sequence of lights and sounds | Starting length & playback speed |
| 🔍 **Where Is It?** | Memorize a grid, then locate the target card | Grid size & memorize time |
| ⬜ **Memory Matrix** | Watch a pattern light up, then recreate it from memory | Grid size & pattern density |
| 🔄 **What Changed?** | Spot the swap after a curtain drops | Preview time & number of changes |

## Features

- **5 distinct games** with a shared header and game selector
- **Per-game setup screen** to pick a **difficulty level**, a **timer**
  (none / 1 minute / 5 minutes / custom) and a number of **rounds**
  (1 / 5 / 10 / custom) before you start
- **Home button** in the header returns you to the game selector from any screen
- **Light / Dark / System** theme toggle, persisted in `localStorage`
- **Per-game statistics dashboard** (best times, scores, accuracy, win rate)
- **Keyboard accessible** (Tab / Enter / Space to activate, Escape to close modals, focus trap)
- **Reduced-motion support** and a responsive mobile-first layout
- **Synthetic sound effects** via the Web Audio API (no external audio files)
- **Canvas confetti** on wins (no external libraries)
- **Lazy-loaded game modules** for a fast initial load

## Tech Stack

- Vanilla JavaScript (ES modules)
- Vite (dev server + build)
- **No runtime dependencies**

## Getting Started

```bash
# Install dependencies
npm install

# Start the dev server (http://localhost:5173/memoroo/)
npm run dev

# Build for production (outputs to dist/)
npm run build

# Preview the production build
npm run preview
```

### npm Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |

> **Note:** The Vite `base` path is `/memoroo/`, so the dev server serves the app at
> `http://localhost:5173/memoroo/`.

## How to Play

Use the **game tabs** in the header to switch games, or the **Choose a Game** cards on
the landing page. Selecting a game opens a **setup screen** where you choose a
**difficulty level**, a **timer** and a number of **rounds** before you start. Each game then shows an on-screen
**"How to play"** instruction and a **gear (Change Settings)** button to return to the
setup screen. A **home button** in the header sends you back to the game selector from any
screen.

The route is `#<gameId>` for the setup screen and `#<gameId>?play` while the game is
running, so your browser's Back button works between them.

### Difficulty Settings (from `constants.js`)

**Classic**

| Difficulty | Grid | Pairs |
|------------|------|-------|
| Easy | 4×4 | 8 |
| Medium | 6×6 | 18 |
| Hard | 8×8 | 32 |
| Custom | 2×2 → 10×10 | (rows × columns) / 2 |

For **Custom**, enter the number of rows and columns (2–10 each). Rows × columns must be even
(so every card has a pair) and may not exceed 100 cards (50 pairs). Invalid sizes show an
inline hint instead of starting a game.

**Simon Says**

| Difficulty | Start length | Playback speed |
|------------|--------------|----------------|
| Easy | 3 | 800 ms (min 300 ms) |
| Medium | 5 | 600 ms (min 250 ms) |
| Hard | 8 | 400 ms (min 200 ms) |

Speed increases each level (`speedIncrement` 50 / 40 / 30 ms) down to the minimum.

**Where Is It?**

Difficulty selects the number of cards (the size of the deck). The deck is
shown for the time chosen in the **Deck preview time** setting, and each
question then has its own find countdown.

| Difficulty | Deck | Cards | Find time |
|------------|------|-------|-----------|
| Easy | 5×2 | 10 | 30 s |
| Medium | 5×3 | 15 | 25 s |
| Hard | 5×5 | 25 | 20 s |
| Custom | 2×2 → 10×10 | rows × columns | 30 s |

**Memory Matrix**

| Difficulty | Grid grows | Pattern density | Show time |
|------------|------------|-----------------|-----------|
| Easy | 3×3 → 5×5 | 30% | 1500 ms |
| Medium | 4×4 → 6×6 | 40% | 1200 ms |
| Hard | 5×5 → 6×6 | 50% | 800 ms |

**What Changed?**

Difficulty selects the grid size (with a **Custom** option to pick your own
rows × columns, 2–10 each), and the **Number of changes** setting picks how many
changes to spot (1 / 2 / 3 / custom 1–10). The grid is shown for the time chosen
in the **Preview time** setting, and the "find the changes" phase then gets its
own per-difficulty countdown.

| Difficulty | Grid | Tiles | Find time |
|------------|------|-------|-----------|
| Easy | 5×2 | 10 | 30 s |
| Medium | 5×3 | 15 | 25 s |
| Hard | 5×5 | 25 | 20 s |
| Custom | 2×2 → 10×10 | rows × columns | 30 s |

### Timer

Most games' setup screens offer an overall **timer** (Simon Says has no timer, since its
challenge is the growing sequence rather than the clock):

| Option | Behaviour |
|--------|-----------|
| None | No time limit — the clock counts up (default) |
| 1 minute | Counts down from 60 s |
| 5 minutes | Counts down from 300 s |
| Custom | Counts down from the number of minutes you enter (1–120) |

When the timer reaches zero the game ends with a **"Time's Up!"** result. **Simon Says** does
not offer a timer.

**Where Is It?** and **What Changed?** are different: their setup timer is a **preview
time** — how long the grid/deck stays visible before it is hidden (Where Is It?) or the
curtain drops (What Changed?) — rather than a game-length cap. It is measured in
**seconds** (Where Is It?: 2 s / 3 s / 5 s / 10 s / custom 1–60 s; What Changed?: 2 s / 5 s
/ 10 s / custom 1–60 s), and the game itself is untimed (the on-screen clock counts up).
What Changed? still applies a per-difficulty countdown while you hunt for the changes.

Your chosen difficulty and timer are remembered per game (`settings.gameSetup`), so the
setup screen is pre-filled the next time you open that game.

### Rounds

Every game's setup screen lets you pick how many **rounds** to play before the game ends:
**1** (the default), **5**, **10**, or a **custom** number (1–100).

A **round** is one full play-through of a game:

| Game | One round = |
|------|-------------|
| Classic | Solve a complete board (all pairs matched) |
| Simon Says | One attempt — until you miss a step (or the timer runs out) |
| Where Is It? | One set of 10 find-the-card questions |
| Memory Matrix | One attempt — until you click a wrong tile (or the timer runs out) |
| What Changed? | Find every change on one board |

When more than one round is selected, each round is followed by a **"Round X of N
complete"** summary with a **Next Round** button, and a final combined summary
(total score/wins, best round, and a per-round breakdown) once every round is done.
With **1 round** the game behaves exactly as before. The setup screen's **timer** applies
per round, and stats (`gamesPlayed`, best scores/times) are recorded once per game.

### Controls

- **Mouse / touch:** click or tap cards, tiles, and pads
- **Keyboard:** `Tab` to move focus, `Enter` / `Space` to activate, `Escape` to close modals
- **Home button** (house icon, far left of the header) returns to the game selector from any screen
- **Change Settings button** (gear icon, in each game) returns to that game's setup screen
- **Theme toggle** (sun/moon icon) cycles through Light → Dark → System
- **Stats button** (bar-chart icon) opens the statistics dashboard

## Data & Persistence

All state is stored in `localStorage` under a single key (`memoroo`) as JSON, via
`src/utils/storage.js`. Missing fields are merged with defaults so older saved data
keeps working. Clearing this key (e.g. browser "Clear site data") resets everything.

- **Theme:** `light` | `dark` | `system` (default `system`)
- **Settings:** `soundEnabled`, `reducedMotion`, `autoAdvance`
- **Stats per game:** best times/moves/scores, accuracy, games played, wins, highest
  level, and more (see `DEFAULT_STATE` in `src/utils/storage.js`)

Changes made in another tab are picked up via the `storage` event.

## Deployment to GitHub Pages

This project includes a GitHub Actions workflow at `.github/workflows/deploy.yml`
that builds and deploys on every push to `main`.

1. Push the repository to GitHub with the default branch named `main`.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Every push to `main` runs `npm ci` + `npm run build` and deploys `dist/` to Pages.

> **Important:** The `base` path in `vite.config.js` is set to `/memoroo/`. If your
> repository has a different name, update it to `/<your-repo-name>/` (and adjust the
> GitHub Pages URL below accordingly).

The site will be available at `https://<username>.github.io/memoroo/`.

## Project Structure

```
memoroo/
├── index.html                    # App shell
├── vite.config.js                # Vite config (base: /memoroo/)
├── package.json
├── .github/workflows/deploy.yml  # GitHub Pages CI/CD
├── public/favicon.svg
└── src/
    ├── main.js                   # App entry, routing, theme, lazy game loading
    ├── router.js                 # Hash-based SPA router
    ├── style.css                 # Global styles + theming CSS variables
    ├── components/               # Reusable UI
    │   ├── Button.js
    │   ├── DifficultySelect.js
    │   ├── GameSetup.js          # Setup screen (difficulty + timer) shown before a game
    │   ├── StatCard.js
    │   └── index.js
    ├── shared/                   # Shared app chrome
    │   ├── Header.js             # Game tabs, theme toggle, stats button
    │   ├── Modal.js
    │   ├── Toast.js
    │   ├── StatsDashboard.js
    │   └── index.js
    ├── utils/                    # Cross-cutting helpers
    │   ├── storage.js            # Namespaced localStorage wrapper
    │   ├── shuffle.js            # Shuffle + pair creation
    │   ├── timer.js              # Game timer (count up/down) + time formatting
    │   ├── audio.js              # Web Audio synthesizer
    │   ├── confetti.js           # Canvas confetti
    │   ├── easing.js             # Animation easing functions
    │   └── index.js
    └── games/
        ├── setupConfig.js        # Per-game setup metadata + timer options
        ├── classic/              # ClassicGame, ClassicBoard, ClassicCard, constants
        ├── simon/                # SimonGame, SimonBoard, SimonPad, constants
        ├── where/                # WhereGame, WhereBoard, WhereCard, constants
        ├── matrix/               # MatrixGame, MatrixBoard, MatrixTile, constants
        └── changed/              # ChangedGame, ChangedBoard, ChangedTile, constants
```

## Browser Support

Targets modern evergreen browsers (Chrome, Edge, Firefox, Safari) that support ES
modules, the Web Audio API, and CSS custom properties. Audio only initializes after
the first user interaction (browser autoplay policy).

## License

MIT
