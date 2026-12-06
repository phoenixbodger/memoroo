/**
 * Memoroo - Memory Game Suite
 * Main entry point
 */
import './style.css'
import { router } from './router.js'
import { Header } from './shared/Header.js'
import { StatsDashboard } from './shared/StatsDashboard.js'
import { toast } from './shared/Toast.js'
import { storage } from './utils/index.js'
import { audio } from './utils/audio.js'
import { GameSetup } from './components/GameSetup.js'
import { GAME_SETUP, normalizeSetup } from './games/setupConfig.js'

const gameViews = {
  classic: () => import('./games/classic/ClassicGame.js').then(m => m.ClassicGame),
  simon: () => import('./games/simon/SimonGame.js').then(m => m.SimonGame),
  where: () => import('./games/where/WhereGame.js').then(m => m.WhereGame),
  matrix: () => import('./games/matrix/MatrixGame.js').then(m => m.MatrixGame),
  changed: () => import('./games/changed/ChangedGame.js').then(m => m.ChangedGame)
}

class App {
  constructor() {
    this.header = null
    this.statsDashboard = null
    this.currentGameView = null
    this.currentSetup = null
    this.currentGameId = 'classic'
    this.init()
  }

  async init() {
    this.applyTheme()
    this.initAudio()
    this.header = new Header(
      (gameId) => this.switchGame(gameId),
      () => this.showStats(),
      () => router.go('')
    )
    this.statsDashboard = new StatsDashboard(() => {})
    this.renderShell()
    this.setupRouter()
    router.start()
    storage.onStorageChange((newState) => {
      if (newState.theme) {
        this.applyTheme()
        this.header?.updateThemeIcon()
      }
    })
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      const theme = storage.getTheme()
      if (theme === 'system') this.applyTheme()
    })
  }

  applyTheme() {
    const theme = storage.getTheme()
    let appliedTheme = theme
    if (theme === 'system') {
      appliedTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    document.documentElement.setAttribute('data-theme', appliedTheme)
  }

  initAudio() {
    const settings = storage.getSettings()
    audio.setEnabled(settings.soundEnabled !== false)
    const initAudio = () => {
      audio.init()
      document.removeEventListener('click', initAudio)
      document.removeEventListener('keydown', initAudio)
    }
    document.addEventListener('click', initAudio, { once: true })
    document.addEventListener('keydown', initAudio, { once: true })
  }

  renderShell() {
    const app = document.getElementById('app')
    app.innerHTML = ''
    const headerEl = this.header.render()
    app.appendChild(headerEl)
    this.mainContent = document.createElement('main')
    this.mainContent.className = 'main-content'
    this.mainContent.id = 'main-content'
    app.appendChild(this.mainContent)
  }

  setupRouter() {
    router.add('', () => this.showGameSelector())
    // `#<gameId>` shows the setup screen; `#<gameId>?play` starts the game.
    Object.keys(gameViews).forEach((gameId) => {
      router.add(gameId, (param) => {
        if (param === 'play') this.loadGame(gameId)
        else this.showSetup(gameId)
      })
    })
    router.add('stats', () => this.showStats())
    router.add('*', () => this.showGameSelector())
  }

  showGameSelector() {
    this.cleanupCurrentGame()
    this.header.setActiveGame('classic')
    this.currentGameId = 'classic'
    this.mainContent.className = 'main-content'
    this.mainContent.innerHTML = this.getSelectorHTML()
    this.mainContent.querySelectorAll('.game-card').forEach(card => {
      card.addEventListener('click', () => {
        const gameId = card.dataset.game
        router.go(gameId)
      })
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          card.click()
        }
      })
    })
  }

  getSelectorHTML() {
    const games = [
      { id: 'classic', name: 'Classic', icon: '\u{1F0CF}', desc: 'Flip cards to find matching pairs. Test your memory with increasing grid sizes.', color: '#ff6b6b' },
      { id: 'simon', name: 'Simon Says', icon: '\u{1F3B5}', desc: 'Repeat an ever-growing sequence of lights and sounds. How far can you go?', color: '#4ecdc4' },
      { id: 'where', name: 'Where Is It?', icon: '\u{1F50D}', desc: 'Memorize a grid of cards, then locate a specific one. Speed and accuracy matter.', color: '#ffe66d' },
      { id: 'matrix', name: 'Memory Matrix', icon: '\u{2B1C}', desc: 'Watch a pattern light up, then recreate it from memory. Grid grows each level.', color: '#a8e6cf' },
      { id: 'changed', name: 'What Changed?', icon: '\u{1F504}', desc: 'Spot the difference after a curtain drops. One tile changes - can you find it?', color: '#c7ceea' }
    ]
    let html = '<div class="game-view game-selector">'
    html += '<header class="game-header">'
    html += '<h1 class="game-title">Choose a Game</h1>'
    html += '</header>'
    html += '<div class="game-grid cols-3" style="grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-top: 1rem;">'
    games.forEach(g => {
      html += '<article class="game-card" data-game="' + g.id + '" tabindex="0" role="button" aria-label="Play ' + g.name + '" style="--game-color: ' + g.color + '">'
      html += '<div class="game-card-icon" style="background: ' + g.color + '">' + g.icon + '</div>'
      html += '<div class="game-card-content">'
      html += '<h2 class="game-card-title">' + g.name + '</h2>'
      html += '<p class="game-card-desc">' + g.desc + '</p>'
      html += '</div>'
      html += '<div class="game-card-play">Play &rarr;</div>'
      html += '</article>'
    })
    html += '</div>'
    html += '</div>'
    return html
  }

  createLoadingElement(gameId) {
    const container = document.createElement('div')
    container.className = 'game-view'
    container.style.cssText = 'display: flex; align-items: center; justify-content: center; min-height: 300px;'
    let html = '<div class="loading" style="text-align: center; color: var(--text-muted);">'
    html += '<div class="spinner" style="width: 40px; height: 40px; border: 3px solid var(--border-color); border-top-color: var(--info); border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 1rem;"></div>'
    html += '<p>Loading ' + gameId + '...</p>'
    html += '</div>'
    container.innerHTML = html
    return container
  }

  showSetup(gameId) {
    this.cleanupCurrentGame()
    this.header.setActiveGame(gameId)
    this.currentGameId = gameId
    const config = GAME_SETUP[gameId]
    const saved = storage.getGameSetup(gameId)
    this.mainContent.className = 'main-content'
    this.mainContent.innerHTML = ''
    this.currentSetup = new GameSetup({
      gameId,
      config,
      initial: saved,
      onStart: (settings) => {
        storage.setGameSetup(gameId, settings)
        router.go(gameId + '?play')
      },
      onHome: () => router.go('')
    })
    this.mainContent.appendChild(this.currentSetup.render())
  }

  async loadGame(gameId) {
    this.cleanupCurrentGame()
    this.header.setActiveGame(gameId)
    this.currentGameId = gameId
    const settings = normalizeSetup(gameId, storage.getGameSetup(gameId))
    try {
      this.mainContent.className = 'main-content'
      this.mainContent.innerHTML = ''
      this.mainContent.appendChild(this.createLoadingElement(gameId))
      const GameClass = await gameViews[gameId]()
      this.currentGameView = new GameClass({
        container: this.mainContent,
        settings,
        onBack: () => router.go(''),
        onChangeSettings: () => router.go(gameId),
        onStats: () => this.showStats()
      })
      await this.currentGameView.init()
    } catch (error) {
      console.error('Failed to load game ' + gameId + ':', error)
      toast.error('Failed to load game. Please refresh the page.')
      this.showGameSelector()
    }
  }

  showStats() {
    this.cleanupCurrentGame()
    this.statsDashboard.open()
  }

  switchGame(gameId) {
    router.go(gameId)
  }

  cleanupCurrentGame() {
    if (this.currentGameView && typeof this.currentGameView.destroy === 'function') {
      this.currentGameView.destroy()
    }
    this.currentGameView = null
    if (this.currentSetup && typeof this.currentSetup.destroy === 'function') {
      this.currentSetup.destroy()
    }
    this.currentSetup = null
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new App())
} else {
  new App()
}

const style = document.createElement('style')
style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }'
document.head.appendChild(style)