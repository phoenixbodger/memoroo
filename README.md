# Memoroo - Memory Game Suite

A collection of **5 classic memory games** built with vanilla JavaScript and Vite, designed to be published on GitHub Pages.

## Games

| Game | Description |
|------|-------------|
| **Classic** | Flip cards two at a time to find matching pairs (4x4, 6x6, 8x8) |
| **Simon Says** | Repeat an ever-growing sequence of lights and sounds |
| **Where Is It?** | Memorize a grid, then locate the target card |
| **Memory Matrix** | Watch a pattern light up, then recreate it (3x3 up to 6x6) |
| **What Changed?** | Spot the swap after a curtain drops |

## Features

- **5 distinct games** with a shared header and game selector
- **Light / Dark / System theme** toggle, persisted in `localStorage`
- **Per-game statistics dashboard** (best times, scores, accuracy, win rate)
- **Keyboard accessible** (Tab / Enter / Space, Escape to close modals, focus trap)
- **Reduced-motion support** and responsive layout
- **Synthetic sound effects** via the Web Audio API (no external files)
- **Canvas confetti** on wins
- **Lazy-loaded game modules** for fast initial load

## Tech Stack

- Vanilla JavaScript (ES modules)
- Vite (dev server + build)
- No runtime dependencies

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:5173/memoroo/)
npm run dev

# Build for production (outputs to dist/)
npm run build

# Preview the production build
npm run preview
```

## Deployment to GitHub Pages

This project includes a GitHub Actions workflow at `.github/workflows/deploy.yml`.

1. Push the repository to GitHub with the default branch named `main`.
2. In **Settings -> Pages**, set **Source** to **GitHub Actions**.
3. Every push to `main` builds the app and deploys `dist/` to GitHub Pages.

> **Important:** The `base` path in `vite.config.js` is set to `/memoroo/`. If your
> repository has a different name, update it to `/<your-repo-name>/`.

The site will be available at `https://<username>.github.io/memoroo/`.

## Project Structure

```
memoroo/
├── index.html
├── vite.config.js
├── .github/workflows/deploy.yml
├── public/favicon.svg
└── src/
    ├── main.js                 # App entry, router wiring, theme
    ├── router.js               # Hash-based SPA router
    ├── style.css               # Global styles + theming variables
    ├── components/             # Reusable UI (Button, DifficultySelect, StatCard)
    ├── shared/                 # Header, Modal, Toast, StatsDashboard
    ├── utils/                  # storage, shuffle, timer, audio, confetti, easing
    └── games/
        ├── classic/
        ├── simon/
        ├── where/
        ├── matrix/
        └── changed/
```

## License

MIT
