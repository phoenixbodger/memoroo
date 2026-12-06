/**
 * Shared header component with game selector, theme toggle, and stats link
 */
import { storage } from '../utils/index.js'

export class Header {
  constructor(onGameChange, onStatsClick, onHome) {
    this.onGameChange = onGameChange
    this.onStatsClick = onStatsClick
    this.onHome = onHome || (() => {})
    this.element = null
    this.games = [
      { id: 'classic', name: 'Classic', icon: '🃏', desc: 'Match pairs' },
      { id: 'simon', name: 'Simon', icon: '🎵', desc: 'Repeat sequence' },
      { id: 'where', name: 'Where Is It?', icon: '🔍', desc: 'Locate the card' },
      { id: 'matrix', name: 'Memory Matrix', icon: '⬜', desc: 'Recall pattern' },
      { id: 'changed', name: 'What Changed?', icon: '🔄', desc: 'Spot the swap' }
    ]
    this.currentGame = 'classic'
  }

  render() {
    this.element = document.createElement('header')
    this.element.className = 'app-header'
    this.element.innerHTML = `
      <div class="header-left">
        <button class="icon-btn home-btn" aria-label="Home" title="Home">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 10.5 12 3l9 7.5"/>
            <path d="M5 9.5V21h14V9.5"/>
            <path d="M9.5 21v-6h5v6"/>
          </svg>
        </button>
        <h1 class="app-title">Memoroo</h1>
        <nav class="game-tabs" role="tablist" aria-label="Game modes">
          ${this.games.map(g => `
            <button 
              class="game-tab${g.id === this.currentGame ? ' active' : ''}" 
              role="tab" 
              aria-selected="${g.id === this.currentGame}"
              data-game="${g.id}"
              aria-label="${g.name}: ${g.desc}"
            >
              <span class="tab-icon">${g.icon}</span>
              <span class="tab-name">${g.name}</span>
            </button>
          `).join('')}
        </nav>
      </div>
      <div class="header-right">
        <button class="icon-btn stats-btn" aria-label="View statistics" title="Statistics">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 20V10M12 20V4M6 20v-6"/>
            <path d="M4 4h16"/>
          </svg>
        </button>
        <button class="icon-btn theme-toggle" aria-label="Toggle theme" title="Toggle theme">
          <svg class="sun-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="5"/>
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
          </svg>
          <svg class="moon-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
          </svg>
        </button>
      </div>
    `
    this.bindEvents()
    this.updateThemeIcon()
    return this.element
  }

  bindEvents() {
    // Game tabs
    this.element.querySelectorAll('.game-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const gameId = btn.dataset.game
        if (gameId !== this.currentGame) {
          this.setActiveGame(gameId)
          this.onGameChange(gameId)
        }
      })
      // Keyboard support
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          btn.click()
        }
      })
    })

    // Home button
    this.element.querySelector('.home-btn').addEventListener('click', () => {
      this.onHome()
    })

    // Stats button
    this.element.querySelector('.stats-btn').addEventListener('click', () => {
      this.onStatsClick()
    })

    // Theme toggle
    this.element.querySelector('.theme-toggle').addEventListener('click', () => {
      this.toggleTheme()
    })
  }

  setActiveGame(gameId) {
    this.currentGame = gameId
    this.element.querySelectorAll('.game-tab').forEach(btn => {
      const isActive = btn.dataset.game === gameId
      btn.classList.toggle('active', isActive)
      btn.setAttribute('aria-selected', isActive)
    })
  }

  toggleTheme() {
    const current = storage.getTheme()
    const themes = ['light', 'dark', 'system']
    const nextIndex = (themes.indexOf(current) + 1) % themes.length
    const nextTheme = themes[nextIndex]
    storage.setTheme(nextTheme)
    document.documentElement.setAttribute('data-theme', nextTheme === 'system' 
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : nextTheme)
    this.updateThemeIcon()
  }

  updateThemeIcon() {
    const theme = storage.getTheme()
    const toggle = this.element.querySelector('.theme-toggle')
    toggle.setAttribute('aria-label', `Theme: ${theme}. Click to change.`)
    toggle.title = `Theme: ${theme}. Click to change.`
  }

  destroy() {
    this.element?.remove()
    this.element = null
  }
}