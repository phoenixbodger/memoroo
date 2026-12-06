/**
 * Classic game constants and configuration
 */

export const DIFFICULTIES = {
  easy: { rows: 4, cols: 4, pairs: 8, label: 'Easy (4×4)', timeLimit: null },
  medium: { rows: 6, cols: 6, pairs: 18, label: 'Medium (6×6)', timeLimit: null },
  hard: { rows: 8, cols: 8, pairs: 32, label: 'Hard (8×8)', timeLimit: null }
}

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