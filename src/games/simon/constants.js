/**
 * Simon game constants
 */

// 16 distinct colours. They are ordered so the first 4 (Easy) and first 9
// (Medium) are the most visually distinct; the remaining 7 fill out the 4×4
// (Hard) grid. Each pad has its own tone frequency (ascending chromatic scale).
export const SIMON_COLORS = [
  { id: 0,  name: 'Red',     bg: '#e03131', border: '#c92a2a', freq: 523.25 }, // C5
  { id: 1,  name: 'Green',   bg: '#2f9e44', border: '#2b8a3e', freq: 554.37 }, // C#5
  { id: 2,  name: 'Blue',    bg: '#1c7ed6', border: '#1971c2', freq: 587.33 }, // D5
  { id: 3,  name: 'Yellow',  bg: '#ffd43b', border: '#f59f00', freq: 622.25 }, // D#5
  { id: 4,  name: 'Orange',  bg: '#f76707', border: '#e8590c', freq: 659.25 }, // E5
  { id: 5,  name: 'Violet',  bg: '#7048e8', border: '#6741d9', freq: 698.46 }, // F5
  { id: 6,  name: 'Cyan',    bg: '#15aabf', border: '#0b7285', freq: 739.99 }, // F#5
  { id: 7,  name: 'Pink',    bg: '#e64980', border: '#d6336c', freq: 783.99 }, // G5
  { id: 8,  name: 'Lime',    bg: '#94d82d', border: '#74b816', freq: 830.61 }, // G#5
  { id: 9,  name: 'Indigo',  bg: '#4263eb', border: '#3b5bdb', freq: 880.00 }, // A5
  { id: 10, name: 'Grape',   bg: '#ae3ec9', border: '#9c36b5', freq: 932.33 }, // A#5
  { id: 11, name: 'Emerald', bg: '#0ca678', border: '#099268', freq: 987.77 }, // B5
  { id: 12, name: 'Brown',   bg: '#a98467', border: '#8d6e63', freq: 1046.50 }, // C6
  { id: 13, name: 'Slate',   bg: '#868e96', border: '#6c757d', freq: 1108.73 }, // C#6
  { id: 14, name: 'Amber',   bg: '#f59f00', border: '#e67700', freq: 1174.66 }, // D6
  { id: 15, name: 'Sky',     bg: '#3bc9db', border: '#22b8cf', freq: 1244.51 }  // D#6
]

// `size` is the grid dimension: Easy = 2×2 (4 pads), Medium = 3×3 (9 pads),
// Hard = 4×4 (16 pads). The pool of available pads is `size * size`.
export const DIFFICULTIES = {
  easy: { size: 2, speed: 800, speedIncrement: 50, minSpeed: 300, label: 'Easy (2×2)' },
  medium: { size: 3, speed: 600, speedIncrement: 40, minSpeed: 250, label: 'Medium (3×3)' },
  hard: { size: 4, speed: 400, speedIncrement: 30, minSpeed: 200, label: 'Hard (4×4)' }
}