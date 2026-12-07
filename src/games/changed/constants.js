/**
 * What Changed? game constants
 */

// Difficulty selects the grid (cards). `rows`/`cols` are the grid dimensions;
// the label is shown to players as "columns × rows", so 5×2 means a 5-wide,
// 2-tall grid. How many changes to spot is chosen separately ("Number of
// changes", see CHANGES_OPTIONS).
export const DIFFICULTIES = {
  easy: { rows: 2, cols: 5, viewTime: 5000, label: 'Easy (5×2)', timeLimit: 30000 },
  medium: { rows: 3, cols: 5, viewTime: 4000, label: 'Medium (5×3)', timeLimit: 25000 },
  hard: { rows: 5, cols: 5, viewTime: 3000, label: 'Hard (5×5)', timeLimit: 20000 },
  custom: { rows: 2, cols: 5, viewTime: 5000, label: 'Custom', timeLimit: 30000 }
}

// Custom grid: the player chooses the number of rows and columns.
export const CUSTOM_DEFAULTS = { rows: 2, cols: 5 }
export const MIN_DIMENSION = 2
export const MAX_DIMENSION = 10

// How long the grid is shown before the curtain drops. This is the "timer"
// shown on the setup screen for this game (see PREVIEW_TIMER_OPTIONS); the
// game itself is untimed and counts elapsed time.
export const PREVIEW_TIMER_OPTIONS = [
  { id: '2s', seconds: 2, label: '2 seconds', description: 'Quick peek', icon: '⚡' },
  { id: '5s', seconds: 5, label: '5 seconds', description: 'Standard', icon: '⏱️' },
  { id: '10s', seconds: 10, label: '10 seconds', description: 'Long look', icon: '☕' },
  { id: 'custom', label: 'Custom', description: 'Choose your own seconds', icon: '⚙️' }
]
export const DEFAULT_PREVIEW_TIMER = '2s'

/**
 * Resolve a stored timer config ({ type, seconds }) into the grid preview
 * time in milliseconds. Returns 0 when the timer is missing/unknown.
 */
export function getPreviewTimeMs(timer) {
  const t = timer || {}
  if (t.type === 'custom') {
    const seconds = Number(t.seconds)
    return Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds) * 1000 : 0
  }
  const option = PREVIEW_TIMER_OPTIONS.find(o => o.id === t.type)
  return option && option.seconds ? option.seconds * 1000 : 0
}

// Number of changes to spot. This is the "Number of changes" setting shown on
// the setup screen for this game. "Random number" lets the game pick a hidden
// count each round (see getChangesCount) so the player never knows up front
// how many changes there are.
export const CHANGES_OPTIONS = [
  { id: '1', value: 1, label: '1 change', description: 'Spot a single change', icon: '1️⃣' },
  { id: '2', value: 2, label: '2 changes', description: 'Spot two changes', icon: '2️⃣' },
  { id: '3', value: 3, label: '3 changes', description: 'Spot three changes', icon: '3️⃣' },
  { id: 'random', label: 'Random number', description: 'The game decides — unknown until you find them', icon: '🎲' }
]
export const DEFAULT_CHANGES = '1'
export const MIN_CHANGES = 1
export const MAX_CHANGES = 10

/**
 * Resolve a stored changes config ({ type }) into the number of changes to
 * place on the board. A "random" type returns a fresh hidden count between
 * MIN_CHANGES and MAX_CHANGES so the player can't predict it. Unknown/missing
 * values fall back to 1.
 */
export function getChangesCount(changes) {
  const c = changes || {}
  if (c.type === 'random') {
    return Math.floor(Math.random() * (MAX_CHANGES - MIN_CHANGES + 1)) + MIN_CHANGES
  }
  const option = CHANGES_OPTIONS.find(o => o.id === c.type)
  return option ? option.value : MIN_CHANGES
}

// The pool of tile faces. Must contain at least as many DISTINCT entries as
// the largest board the game allows (MAX_DIMENSION × MAX_DIMENSION = 100
// tiles) so a full 10×10 custom board fills with unique faces. Keep every entry
// unique.
export const EMOJI_SETS = [
  '🔴','🟠','🟡','🟢','🔵','🟣','🟤','⚫','⚪','🔶','🔷','🔸','🔹','⭐','🌟','✨',
  '💎','💍','🏅','🏆','🥇','🥈','🥉','⚽','⚾','🏀','🏐','🏈','🎾','🏓','🏸','🥅',
  '🎯','🎮','🕹️','🎲','🎰','🎳','🎱','🎴','🃏','🀄','🎭','🎨','🎪','🎤','🎧','🎼',
  '🎹','🎻','🎺','🎷','🎸','🥁','🪕','📻','📱','💻','⌨️','🖥️','🖨️','🖱️','🖲️','🗜️',
  '💽','💾','💿','📀','📷','📸','📹','🎥','📽️','🎞️','📞','☎️','📟','📠','🔋','🔌',
  '✏️','✒️','🖊️','🖋️','📝','📖','📚','📔','📕','📗','📘','📙','📓','📒','📃','📄',
  '☀️','🌤️','⛅','🌥️','☁️','🌦️','🌧️','⛈️','🌩️','🌨️','❄️','☃️','⛄','🌬️','💨','🌪️'
]