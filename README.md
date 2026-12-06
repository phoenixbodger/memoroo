# 🧠 Memoroo — Memory Game Suite

A collection of **5 classic memory games** built with **vanilla JavaScript (ES modules)** and **Vite**, designed to be published on **GitHub Pages**. No runtime dependencies — just the browser platform.

## Games

| Game | Description | Difficulty scales by |
|------|-------------|----------------------|
| 🃏 **Classic** | Flip cards two at a time to find matching pairs | Grid size (4×4 → 8×8) |
| 🎵 **Simon Says** | Repeat an ever-growing sequence of lights and sounds | Starting length & playback speed |
| 🔍 **Where Is It?** | Memorize a grid, then locate the target card | Grid size & memorize time |
| ⬜ **Memory Matrix** | Watch a pattern light up, then recreate it from memory | Grid size & pattern density |
| 🔄 **What Changed?** | Spot the swap after a curtain drops | View time & number of changes |

## Features

- **5 distinct games** with a shared header and game selector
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
the landing page. Each game shows an on-screen **"How to play"** instruction and a
difficulty selector.

### Difficulty Settings (from `constants.js`)

**Classic**

| Difficulty | Grid | Pairs |
|------------|------|-------|
| Easy | 4×4 | 8 |
| Medium | 6×6 | 18 |
| Hard | 8×8 | 32 |

**Simon Says**

| Difficulty | Start length | Playback speed |
|------------|--------------|----------------|
| Easy | 3 | 800 ms (min 300 ms) |
| Medium | 5 | 600 ms (min 250 ms) |
| Hard | 8 | 400 ms (min 200 ms) |

Speed increases each level (`speedIncrement` 50 / 40 / 30 ms) down to the minimum.

**Where Is It?**

| Difficulty | Grid | Memorize time | Time limit |
|------------|------|---------------|------------|
| Easy | 4×4 | 3.0 s | 30 s |
| Medium | 6×6 | 2.0 s | 25 s |
| Hard | 8×8 | 1.0 s | 20 s |

**Memory Matrix**

| Difficulty | Grid grows | Pattern density | Show time |
|------------|------------|-----------------|-----------|
| Easy | 3×3 → 5×5 | 30% | 1500 ms |
| Medium | 4×4 → 6×6 | 40% | 1200 ms |
| Hard | 5×5 → 6×6 | 50% | 800 ms |

**What Changed?**

| Difficulty | Grid | View time | Changes | Time limit |
|------------|------|-----------|---------|------------|
| Easy | 4×4 | 5.0 s | 1 | 30 s |
| Medium | 4×4 | 4.0 s | 1 | 25 s |
| Hard | 4×4 | 3.0 s | 2 | 20 s |

### Controls

- **Mouse / touch:** click or tap cards, tiles, and pads
- **Keyboard:** `Tab` to move focus, `Enter` / `Space` to activate, `Escape` to close modals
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
    │   ├── timer.js              # Timer + time formatting
    │   ├── audio.js              # Web Audio synthesizer
    │   ├── confetti.js           # Canvas confetti
    │   ├── easing.js             # Animation easing functions
    │   └── index.js
    └── games/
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
