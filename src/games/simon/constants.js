/**
 * Simon game constants
 */

export const SIMON_COLORS = [
  { id: 0, name: 'Red', bg: '#c92a2a', border: '#a61e1e', freq: 523.25 },    // C5
  { id: 1, name: 'Green', bg: '#37b24d', border: '#2b8a3e', freq: 659.25 },  // E5
  { id: 2, name: 'Yellow', bg: '#f08c00', border: '#e67700', freq: 783.99 }, // G5
  { id: 3, name: 'Blue', bg: '#1971c2', border: '#1864ab', freq: 1046.5 }    // C6
]

export const DIFFICULTIES = {
  easy: { startLength: 3, speed: 800, speedIncrement: 50, minSpeed: 300, label: 'Easy' },
  medium: { startLength: 5, speed: 600, speedIncrement: 40, minSpeed: 250, label: 'Medium' },
  hard: { startLength: 8, speed: 400, speedIncrement: 30, minSpeed: 200, label: 'Hard' }
}