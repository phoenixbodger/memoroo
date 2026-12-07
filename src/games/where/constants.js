/**
 * Where Is It? game constants
 */

// Difficulty selects the number of cards on the board (the "deck").
// `rows`/`cols` are the grid dimensions; the label is shown to players as
// "columns × rows" so 5×2 means a 5-wide, 2-tall deck of 10 cards.
// The deck is shown for the time chosen on the setup screen (see
// DECK_TIMER_OPTIONS); `timeLimit` is the per-question "find it" countdown.
export const DIFFICULTIES = {
  easy: { rows: 2, cols: 5, label: 'Easy (5×2)', timeLimit: 30000 },
  medium: { rows: 3, cols: 5, label: 'Medium (5×3)', timeLimit: 25000 },
  hard: { rows: 5, cols: 5, label: 'Hard (5×5)', timeLimit: 20000 },
  custom: { label: 'Custom', timeLimit: 30000 }
}

// Custom deck: the player chooses the number of rows and columns.
export const CUSTOM_DEFAULTS = { rows: 2, cols: 5 }
export const MIN_DIMENSION = 2
export const MAX_DIMENSION = 10

// How long the deck is shown before the player has to find the target card.
// This is the "timer" shown on the setup screen for this game.
export const DECK_TIMER_OPTIONS = [
  { id: '2s', seconds: 2, label: '2 seconds', description: 'Quick peek', icon: '⚡' },
  { id: '3s', seconds: 3, label: '3 seconds', description: 'Standard', icon: '⏱️' },
  { id: '5s', seconds: 5, label: '5 seconds', description: 'Relaxed', icon: '🐢' },
  { id: '10s', seconds: 10, label: '10 seconds', description: 'Long look', icon: '☕' },
  { id: 'custom', label: 'Custom', description: 'Choose your own seconds', icon: '⚙️' }
]
export const DEFAULT_DECK_TIMER = '3s'

/**
 * Resolve a stored timer config ({ type, seconds }) into the deck preview
 * time in milliseconds. Returns 0 when the timer is missing/unknown.
 */
export function getDeckTimeMs(timer) {
  const t = timer || {}
  if (t.type === 'custom') {
    const seconds = Number(t.seconds)
    return Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds) * 1000 : 0
  }
  const option = DECK_TIMER_OPTIONS.find(o => o.id === t.type)
  return option ? option.seconds * 1000 : 0
}

// The pool of card faces. Cards must all be DISTINCT (see WhereGame.newGame):
// a duplicated value would make the target ambiguous because two tiles would
// match the prompt. The pool is therefore sized to cover the largest deck the
// game allows (MAX_DIMENSION × MAX_DIMENSION = 100 cards) and must contain no
// duplicate entries.
export const EMOJI_SETS = [
  '🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🫐','🍈','🍒','🍑','🥭','🍍','🥥','🥝',
  '🍅','🍆','🥑','🥦','🥬','🥒','🌶️','🫑','🌽','🥕','🫒','🧄','🧅','🥔','🍠','🥐',
  '🥯','🍞','🥖','🥨','🧀','🥚','🍳','🧈','🥞','🧇','🥓','🥩','🍗','🍖','🦴','🌭',
  '🍔','🍟','🍕','🫓','🥪','🥙','🧆','🌮','🌯','🫔','🥗','🍿','🫕','🧂','🥫','🍱',
  '🍘','🍙','🍚','🍛','🍜','🍝','🍲','🍢','🍣','🍤','🍥','🥮','🍡','🥟','🥠','🥡',
  '🧃','🥤','🧋','🍵','☕','🍶','🍾','🍷','🍸','🍹','🍺','🍻','🥂','🥃','🍯','🧉',
  '🍫','🍬','🍭','🍮','🍰','🎂','🧁','🥧','🍦','🍨','🍧','🍩','🍪','🌰','🥜','🧊'
]