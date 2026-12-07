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
import {
  PREVIEW_TIMER_OPTIONS as CHANGED_PREVIEW_TIMER_OPTIONS,
  DEFAULT_PREVIEW_TIMER as DEFAULT_CHANGED_PREVIEW_TIMER,
  CHANGES_OPTIONS,
  DEFAULT_CHANGES,
  MIN_CHANGES,
  MAX_CHANGES,
  CUSTOM_DEFAULTS as CHANGED_CUSTOM_DEFAULTS,
  MIN_DIMENSION as CHANGED_MIN_DIMENSION,
  MAX_DIMENSION as CHANGED_MAX_DIMENSION
} from './changed/constants.js'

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
      { id: 'easy', label: 'Easy', description: '2×2 grid · slower sequences', icon: '🟢' },
      { id: 'medium', label: 'Medium', description: '3×3 grid · normal speed', icon: '🟡' },
      { id: 'hard', label: 'Hard', description: '4×4 grid · faster sequences', icon: '🔴' }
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
    supportsCustomSize: true,
    customSize: {
      defaults: CHANGED_CUSTOM_DEFAULTS,
      min: CHANGED_MIN_DIMENSION,
      max: CHANGED_MAX_DIMENSION,
      // The changed game doesn't pair cards, so an odd total is allowed.
      requireEvenTotal: false
    },
    // For this game the timer controls how long the grid is shown to memorize
    // before the curtain drops.
    timerLabel: 'Preview time',
    timerUnit: 'seconds',
    timerOptions: CHANGED_PREVIEW_TIMER_OPTIONS,
    defaultTimer: DEFAULT_CHANGED_PREVIEW_TIMER,
    // How many changes to spot is chosen separately from the grid size.
    supportsChanges: true,
    changes: {
      options: CHANGES_OPTIONS,
      min: MIN_CHANGES,
      max: MAX_CHANGES,
      default: DEFAULT_CHANGES
    },
    difficulties: [
      { id: 'easy', label: 'Easy', description: '5×2 grid (10 tiles)', icon: '🟢' },
      { id: 'medium', label: 'Medium', description: '5×3 grid (15 tiles)', icon: '🟡' },
      { id: 'hard', label: 'Hard', description: '5×5 grid (25 tiles)', icon: '🔴' },
      { id: 'custom', label: 'Custom', description: 'Choose your own size', icon: '⚙️' }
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

/**
 * Rounds options offered on every setup screen. A "round" is one full
 * play-through of a game (a solved board, one attempt, or one question set).
 * `id` values are consumed by `getRoundCount`.
 */
export const ROUNDS_OPTIONS = [
  { id: '1', label: '1 round', description: 'Single round', icon: '1️⃣' },
  { id: '5', label: '5 rounds', description: 'Five rounds', icon: '5️⃣' },
  { id: '10', label: '10 rounds', description: 'Ten rounds', icon: '🔟' },
  { id: 'custom', label: 'Custom', description: 'Choose your own', icon: '⚙️' }
]

export const MIN_ROUNDS = 1
export const MAX_ROUNDS = 100

/**
 * Resolve a stored rounds config ({ type, count }) into the number of rounds to
 * play. Unknown/missing values fall back to 1 (a single round, the previous
 * behaviour). `type` is a numeric id ('1' / '5' / '10') or 'custom'.
 */
export function getRoundCount(rounds) {
  const r = rounds || {}
  if (r.type === 'custom') {
    const n = Math.round(Number(r.count))
    return Number.isFinite(n) ? Math.min(MAX_ROUNDS, Math.max(MIN_ROUNDS, n)) : MIN_ROUNDS
  }
  const n = parseInt(r.type, 10)
  return Number.isFinite(n) && n > 0 ? Math.min(MAX_ROUNDS, n) : MIN_ROUNDS
}

/** The default (unconfigured) setup for a game. */
export function defaultSetup(gameId) {
  const cfg = GAME_SETUP[gameId] || {}
  const base = {
    difficulty: 'easy',
    timer: { type: cfg.defaultTimer || 'none', minutes: 0, seconds: 0 },
    rounds: { type: '1', count: 1 }
  }
  if (cfg.supportsCustomSize && cfg.customSize) {
    base.customRows = cfg.customSize.defaults.rows
    base.customCols = cfg.customSize.defaults.cols
  }
  if (cfg.supportsChanges && cfg.changes) {
    base.changes = { type: cfg.changes.default || '1', count: 1 }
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
  // Rounds: accept only known numeric ids or a custom count; anything else
  // falls back to a single round.
  const savedRounds = saved.rounds || {}
  const rounds = ROUNDS_OPTIONS.some(o => o.id === savedRounds.type)
    ? { type: savedRounds.type, count: savedRounds.count || 1 }
    : { type: '1', count: 1 }
  const result = {
    difficulty: saved.difficulty || defaults.difficulty,
    customRows: saved.customRows || defaults.customRows || CUSTOM_DEFAULTS.rows,
    customCols: saved.customCols || defaults.customCols || CUSTOM_DEFAULTS.cols,
    timer: resolvedTimer,
    rounds
  }
  // Games that offer a "number of changes" setting (e.g. What Changed?) only
  // accept the ids they list; anything else falls back to the default.
  if (cfg.supportsChanges) {
    const savedChanges = saved.changes || {}
    result.changes = (cfg.changes && cfg.changes.options || []).some(o => o.id === savedChanges.type)
      ? { type: savedChanges.type, count: savedChanges.count || 1 }
      : { type: defaults.changes.type, count: 1 }
  }
  return result
}
