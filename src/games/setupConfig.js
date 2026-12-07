/**
 * Per-game setup metadata used by the shared GameSetup screen.
 *
 * Each entry describes how a game is configured BEFORE it starts:
 *  - its display name/icon/description,
 *  - the difficulty options offered,
 *  - whether it supports a custom board size (Classic and Where Is It?),
 *  - optional per-game timer settings (`timerOptions`, `timerUnit`,
 *    `timerLabel`, `defaultTimer`). When a game omits these it falls back to
 *    the shared `TIMER_OPTIONS` (minutes).
 *
 * Difficulty ids must match the keys of each game's `DIFFICULTIES` map.
 */
import { CUSTOM_DEFAULTS, MIN_DIMENSION, MAX_DIMENSION, MAX_PAIRS } from './classic/constants.js'
import {
  CUSTOM_DEFAULTS as WHERE_CUSTOM_DEFAULTS,
  MIN_DIMENSION as WHERE_MIN_DIMENSION,
  MAX_DIMENSION as WHERE_MAX_DIMENSION,
  DECK_TIMER_OPTIONS,
  DEFAULT_DECK_TIMER
} from './where/constants.js'

export const GAME_SETUP = {
  classic: {
    name: 'Classic',
    icon: '🃏',
    color: '#ff6b6b',
    description: 'Flip cards two at a time to find matching pairs. Match them all to win!',
    supportsCustomSize: true,
    customSize: {
      defaults: CUSTOM_DEFAULTS,
      min: MIN_DIMENSION,
      max: MAX_DIMENSION,
      maxPairs: MAX_PAIRS
    },
    difficulties: [
      { id: 'easy', label: 'Easy', description: '4×4 grid', icon: '🟢' },
      { id: 'medium', label: 'Medium', description: '6×6 grid', icon: '🟡' },
      { id: 'hard', label: 'Hard', description: '8×8 grid', icon: '🔴' },
      { id: 'custom', label: 'Custom', description: 'Choose your own size', icon: '⚙️' }
    ]
  },
  simon: {
    name: 'Simon Says',
    icon: '🎵',
    color: '#4ecdc4',
    description: 'Repeat an ever-growing sequence of lights and sounds. How far can you go?',
    supportsCustomSize: false,
    supportsTimer: false,
    difficulties: [
      { id: 'easy', label: 'Easy', description: 'Slower, shorter sequences', icon: '🟢' },
      { id: 'medium', label: 'Medium', description: 'Normal speed', icon: '🟡' },
      { id: 'hard', label: 'Hard', description: 'Faster, longer sequences', icon: '🔴' }
    ]
  },
  where: {
    name: 'Where Is It?',
    icon: '🔍',
    color: '#ffe66d',
    description: 'Memorize a grid of cards, then locate a specific one. Speed and accuracy matter.',
    supportsCustomSize: true,
    customSize: {
      defaults: WHERE_CUSTOM_DEFAULTS,
      min: WHERE_MIN_DIMENSION,
      max: WHERE_MAX_DIMENSION,
      // The where game doesn't pair cards, so an odd total is allowed.
      requireEvenTotal: false
    },
    // For this game the timer controls how long the deck is shown.
    timerLabel: 'Deck preview time',
    timerUnit: 'seconds',
    timerOptions: DECK_TIMER_OPTIONS,
    defaultTimer: DEFAULT_DECK_TIMER,
    difficulties: [
      { id: 'easy', label: 'Easy', description: '5×2 deck (10 cards)', icon: '🟢' },
      { id: 'medium', label: 'Medium', description: '5×3 deck (15 cards)', icon: '🟡' },
      { id: 'hard', label: 'Hard', description: '5×5 deck (25 cards)', icon: '🔴' },
      { id: 'custom', label: 'Custom', description: 'Choose your own size', icon: '⚙️' }
    ]
  },
  matrix: {
    name: 'Memory Matrix',
    icon: '⬜',
    color: '#a8e6cf',
    description: 'Watch a pattern light up, then recreate it from memory. The grid grows each level.',
    supportsCustomSize: false,
    difficulties: [
      { id: 'easy', label: 'Easy', description: 'Smaller grids, fewer lights', icon: '🟢' },
      { id: 'medium', label: 'Medium', description: 'Medium grids', icon: '🟡' },
      { id: 'hard', label: 'Hard', description: 'Larger grids, denser patterns', icon: '🔴' }
    ]
  },
  changed: {
    name: 'What Changed?',
    icon: '🔄',
    color: '#c7ceea',
    description: 'Spot the difference after a curtain drops. Can you find every change?',
    supportsCustomSize: false,
    difficulties: [
      { id: 'easy', label: 'Easy', description: '4×4 grid, 1 change', icon: '🟢' },
      { id: 'medium', label: 'Medium', description: '4×4 grid, 1 change', icon: '🟡' },
      { id: 'hard', label: 'Hard', description: '4×4 grid, 2 changes', icon: '🔴' }
    ]
  }
}

/**
 * Timer options offered on every setup screen.
 * `id` values are consumed by `getTimerDurationMs` in utils/timer.js.
 */
export const TIMER_OPTIONS = [
  { id: 'none', label: 'None', description: 'No time limit', icon: '🕒' },
  { id: '1m', label: '1 minute', description: '60 seconds', icon: '⏱️' },
  { id: '5m', label: '5 minutes', description: '300 seconds', icon: '⌛' },
  { id: 'custom', label: 'Custom', description: 'Set your own time', icon: '⚙️' }
]

/** The default (unconfigured) setup for a game. */
export function defaultSetup(gameId) {
  const cfg = GAME_SETUP[gameId] || {}
  const base = { difficulty: 'easy', timer: { type: cfg.defaultTimer || 'none', minutes: 0, seconds: 0 } }
  if (cfg.supportsCustomSize && cfg.customSize) {
    base.customRows = cfg.customSize.defaults.rows
    base.customCols = cfg.customSize.defaults.cols
  }
  return base
}

/** Merge previously-saved settings with defaults so every field is present. */
export function normalizeSetup(gameId, saved = {}) {
  const cfg = GAME_SETUP[gameId] || {}
  const defaults = defaultSetup(gameId)
  let timer = saved.timer && saved.timer.type ? saved.timer : defaults.timer
  // Games that list their own timer options only accept those ids; anything
  // else (e.g. a stale "none" from an older version) falls back to the default.
  if (Array.isArray(cfg.timerOptions) && !cfg.timerOptions.some(o => o.id === timer.type)) {
    timer = defaults.timer
  }
  // Games that don't offer a timer always run without a time limit.
  const resolvedTimer = cfg.supportsTimer === false
    ? { type: 'none', minutes: 0, seconds: 0 }
    : { type: timer.type, minutes: timer.minutes || 0, seconds: timer.seconds || 0 }
  return {
    difficulty: saved.difficulty || defaults.difficulty,
    customRows: saved.customRows || defaults.customRows || CUSTOM_DEFAULTS.rows,
    customCols: saved.customCols || defaults.customCols || CUSTOM_DEFAULTS.cols,
    timer: resolvedTimer
  }
}
