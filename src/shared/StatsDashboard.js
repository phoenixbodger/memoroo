/**
 * Combined statistics dashboard modal
 */
import { Modal } from './Modal.js'
import { storage } from '../utils/index.js'

const GAME_INFO = {
  classic: { name: 'Classic', icon: '🃏', color: '#ff6b6b' },
  simon: { name: 'Simon', icon: '🎵', color: '#4ecdc4' },
  where: { name: 'Where Is It?', icon: '🔍', color: '#ffe66d' },
  matrix: { name: 'Memory Matrix', icon: '⬜', color: '#a8e6cf' },
  changed: { name: 'What Changed?', icon: '🔄', color: '#c7ceea' }
}

export class StatsDashboard {
  constructor(onClose) {
    this.onClose = onClose
    this.modal = null
  }

  open() {
    const stats = storage.getAll().stats
    const content = this.renderStats(stats)
    
    this.modal = new Modal({
      title: '📊 Statistics Dashboard',
      content,
      actions: [
        { label: 'Close', className: 'primary', handler: () => this.close() }
      ],
      onClose: () => this.onClose()
    })
    this.modal.open()
  }

  close() {
    this.modal?.close()
  }

  renderStats(stats) {
    const totalGames = Object.values(stats).reduce((sum, s) => sum + (s.gamesPlayed || 0), 0)
    const totalWins = Object.values(stats).reduce((sum, s) => sum + (s.totalWins || 0), 0)

    return `
      <div class="stats-dashboard">
        <div class="stats-summary">
          <div class="stat-card summary">
            <span class="stat-value">${totalGames}</span>
            <span class="stat-label">Total Games</span>
          </div>
          <div class="stat-card summary">
            <span class="stat-value">${totalWins}</span>
            <span class="stat-label">Total Wins</span>
          </div>
          <div class="stat-card summary">
            <span class="stat-value">${totalGames > 0 ? Math.round((totalWins / totalGames) * 100) : 0}%</span>
            <span class="stat-label">Win Rate</span>
          </div>
        </div>
        
        <div class="stats-games">
          ${Object.entries(GAME_INFO).map(([id, info]) => this.renderGameStats(id, info, stats[id] || {})).join('')}
        </div>
      </div>
    `
  }

  renderGameStats(id, info, gameStats) {
    const played = gameStats.gamesPlayed || 0
    const won = gameStats.totalWins || 0
    
    let details = ''
    if (id === 'classic') {
      details = this.renderClassicDetails(gameStats)
    } else if (id === 'simon') {
      details = this.renderSimonDetails(gameStats)
    } else if (id === 'where') {
      details = this.renderWhereDetails(gameStats)
    } else if (id === 'matrix') {
      details = this.renderMatrixDetails(gameStats)
    } else if (id === 'changed') {
      details = this.renderChangedDetails(gameStats)
    }

    return `
      <details class="game-stats-card" style="--game-color: ${info.color}" ${played > 0 ? 'open' : ''}>
        <summary class="game-stats-header">
          <span class="game-icon" style="background: ${info.color}">${info.icon}</span>
          <div class="game-info">
            <h3>${info.name}</h3>
            <span class="games-played">${played} game${played !== 1 ? 's' : ''} played</span>
          </div>
          <div class="game-winrate">
            ${played > 0 ? Math.round((won / played) * 100) : 0}% win rate
          </div>
        </summary>
        <div class="game-stats-details">
          ${details}
        </div>
      </details>
    `
  }

  renderClassicDetails(s) {
    const bestTimes = s.bestTime || {}
    const bestMoves = s.bestMoves || {}
    return `
      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-label">Best Time (Easy)</span>
          <span class="stat-value">${bestTimes.easy ? this.formatTime(bestTimes.easy) : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Moves (Easy)</span>
          <span class="stat-value">${bestMoves.easy || '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Time (Medium)</span>
          <span class="stat-value">${bestTimes.medium ? this.formatTime(bestTimes.medium) : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Moves (Medium)</span>
          <span class="stat-value">${bestMoves.medium || '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Time (Hard)</span>
          <span class="stat-value">${bestTimes.hard ? this.formatTime(bestTimes.hard) : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Moves (Hard)</span>
          <span class="stat-value">${bestMoves.hard || '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Time (Custom)</span>
          <span class="stat-value">${bestTimes.custom ? this.formatTime(bestTimes.custom) : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Moves (Custom)</span>
          <span class="stat-value">${bestMoves.custom || '—'}</span>
        </div>
      </div>
    `
  }

  renderSimonDetails(s) {
    return `
      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-label">Highest Level</span>
          <span class="stat-value">${s.highestLevel || 0}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Score</span>
          <span class="stat-value">${s.bestScore || 0}</span>
        </div>
      </div>
    `
  }

  renderWhereDetails(s) {
    const bestTimes = s.bestTime || {}
    const bestAccuracy = s.bestAccuracy || {}
    return `
      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-label">Best Time (Easy)</span>
          <span class="stat-value">${bestTimes.easy ? this.formatTime(bestTimes.easy) : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Accuracy (Easy)</span>
          <span class="stat-value">${bestAccuracy.easy ? (bestAccuracy.easy * 100).toFixed(1) + '%' : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Time (Medium)</span>
          <span class="stat-value">${bestTimes.medium ? this.formatTime(bestTimes.medium) : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Accuracy (Medium)</span>
          <span class="stat-value">${bestAccuracy.medium ? (bestAccuracy.medium * 100).toFixed(1) + '%' : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Time (Hard)</span>
          <span class="stat-value">${bestTimes.hard ? this.formatTime(bestTimes.hard) : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Accuracy (Hard)</span>
          <span class="stat-value">${bestAccuracy.hard ? (bestAccuracy.hard * 100).toFixed(1) + '%' : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Time (Custom)</span>
          <span class="stat-value">${bestTimes.custom ? this.formatTime(bestTimes.custom) : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Accuracy (Custom)</span>
          <span class="stat-value">${bestAccuracy.custom ? (bestAccuracy.custom * 100).toFixed(1) + '%' : '—'}</span>
        </div>
      </div>
    `
  }

  renderMatrixDetails(s) {
    return `
      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-label">Highest Level</span>
          <span class="stat-value">${s.highestLevel || 0}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Accuracy</span>
          <span class="stat-value">${s.bestAccuracy ? (s.bestAccuracy * 100).toFixed(1) + '%' : '—'}</span>
        </div>
      </div>
    `
  }

  renderChangedDetails(s) {
    const bestTimes = s.bestTime || {}
    return `
      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-label">Best Time (Easy)</span>
          <span class="stat-value">${bestTimes.easy ? this.formatTime(bestTimes.easy) : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Score (Easy)</span>
          <span class="stat-value">${s.bestScore?.easy || '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Time (Medium)</span>
          <span class="stat-value">${bestTimes.medium ? this.formatTime(bestTimes.medium) : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Score (Medium)</span>
          <span class="stat-value">${s.bestScore?.medium || '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Time (Hard)</span>
          <span class="stat-value">${bestTimes.hard ? this.formatTime(bestTimes.hard) : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Best Score (Hard)</span>
          <span class="stat-value">${s.bestScore?.hard || '—'}</span>
        </div>
      </div>
    `
  }

  formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    const centiseconds = Math.floor((ms % 1000) / 10)
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`
  }
}