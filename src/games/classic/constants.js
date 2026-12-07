/**
 * Classic game constants and configuration
 */

export const DIFFICULTIES = {
  easy: { rows: 4, cols: 4, pairs: 8, label: 'Easy (4×4)', timeLimit: null },
  medium: { rows: 6, cols: 6, pairs: 18, label: 'Medium (6×6)', timeLimit: null },
  hard: { rows: 8, cols: 8, pairs: 32, label: 'Hard (8×8)', timeLimit: null }
}

// Custom level: the player chooses the number of rows and columns.
export const CUSTOM_DEFAULTS = { rows: 4, cols: 4 }
export const MIN_DIMENSION = 2
export const MAX_DIMENSION = 10

// Each pair uses one unique emoji, so the number of pairs is capped by EMOJI_SETS.
export const MAX_PAIRS = 80

export const EMOJI_SETS = [
  '🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐧',
  '🐦','🐤','🦆','🦅','🦉','🦇','🐺','🐗','🐴','🦄','🐝','🐛','🦋','🐌','🐞','🐜',
  '🦟','🦗','🕷️','🦂','🐢','🐍','🦎','🦖','🦕','🐙','🦑','🦐','🦞','🦀','🐡','🐠',
  '🐟','🐬','🐳','🐋','🦈','🐊','🐅','🐆','🦓','🦍','🦧','🦣','🐘','🦛','🦏','🐪',
  '🐫','🦒','🦘','🦬','🐃','🐂','🐄','🐎','🐖','🐏','🐑','🦙','🐐','🦌','🐕','🐩'
]

export const CARD_BACK = '❓'

export const STORAGE_KEYS = {
  bestTime: 'classic_bestTime',
  bestMoves: 'classic_bestMoves'
}