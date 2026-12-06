/**
 * Fisher-Yates shuffle algorithm - unbiased, O(n)
 * Returns a new shuffled array (does not mutate input)
 */
export function shuffle(array) {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/**
 * Shuffle in place (mutates original array)
 */
export function shuffleInPlace(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[array[i], array[j]] = [array[j], array[i]]
  }
  return array
}

/**
 * Create pairs from a list of items (for memory games)
 * e.g., ['🐶', '🐱'] -> ['🐶', '🐶', '🐱', '🐱'] (shuffled)
 */
export function createPairs(items, pairsPerItem = 2) {
  const result = []
  for (const item of items) {
    for (let i = 0; i < pairsPerItem; i++) {
      result.push({ id: `${item}-${i}`, value: item, matched: false })
    }
  }
  return shuffle(result)
}

/**
 * Pick n unique random items from an array
 */
export function pickRandom(array, count) {
  const shuffled = shuffle(array)
  return shuffled.slice(0, Math.min(count, array.length))
}

/**
 * Generate a random sequence of indices (for Simon game)
 */
export function generateSequence(length, poolSize) {
  return Array.from({ length }, () => Math.floor(Math.random() * poolSize))
}