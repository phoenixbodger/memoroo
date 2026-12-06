/**
 * LocalStorage wrapper with namespacing, JSON serialization, and defaults
 */
const STORAGE_KEY = 'memoroo'

const DEFAULT_STATE = {
  theme: 'system',
  settings: {
    soundEnabled: true,
    reducedMotion: false,
    autoAdvance: true,
    gameSetup: {}
  },
  stats: {
    classic: { bestTime: {}, bestMoves: {}, gamesPlayed: 0, totalWins: 0 },
    simon: { highestLevel: 0, bestScore: 0, gamesPlayed: 0, totalScore: 0 },
    where: { bestTime: {}, bestAccuracy: {}, gamesPlayed: 0, totalCorrect: 0 },
    matrix: { highestLevel: 0, bestAccuracy: {}, gamesPlayed: 0, totalCorrect: 0 },
    changed: { bestTime: {}, bestScore: 0, gamesPlayed: 0, totalWins: 0 }
  }
}

function read() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_STATE }
    const parsed = JSON.parse(raw)
    // Merge with defaults to handle new fields
    return deepMerge(DEFAULT_STATE, parsed)
  } catch {
    return { ...DEFAULT_STATE }
  }
}

function write(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (e) {
    console.warn('Failed to write to localStorage:', e)
  }
}

function deepMerge(target, source) {
  const result = { ...target }
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(target[key] || {}, source[key])
    } else {
      result[key] = source[key]
    }
  }
  return result
}

export const storage = {
  getAll() {
    return read()
  },

  getTheme() {
    return read().theme
  },

  setTheme(theme) {
    const state = read()
    state.theme = theme
    write(state)
  },

  getSettings() {
    return read().settings
  },

  updateSettings(partial) {
    const state = read()
    state.settings = { ...state.settings, ...partial }
    write(state)
  },

  // Per-game setup (difficulty + timer) chosen on the setup screen.
  getGameSetup(game) {
    return read().settings.gameSetup?.[game] || {}
  },

  setGameSetup(game, partial) {
    const state = read()
    state.settings.gameSetup = { ...(state.settings.gameSetup || {}) }
    state.settings.gameSetup[game] = { ...(state.settings.gameSetup[game] || {}), ...partial }
    write(state)
  },

  getStats(game) {
    return read().stats[game] || {}
  },

  updateStats(game, partial) {
    const state = read()
    if (!state.stats[game]) state.stats[game] = {}
    state.stats[game] = { ...state.stats[game], ...partial }
    write(state)
  },

  incrementGamesPlayed(game) {
    const state = read()
    if (!state.stats[game]) state.stats[game] = { gamesPlayed: 0 }
    state.stats[game].gamesPlayed = (state.stats[game].gamesPlayed || 0) + 1
    write(state)
  },

  clearAll() {
    localStorage.removeItem(STORAGE_KEY)
  },

  // Listen for storage changes from other tabs
  onStorageChange(callback) {
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) {
        try {
          callback(JSON.parse(e.newValue || '{}'))
        } catch {
          callback({})
        }
      }
    })
  }
}

// Standalone helper kept for convenience
export function onStorageChange(callback) {
  storage.onStorageChange(callback)
}