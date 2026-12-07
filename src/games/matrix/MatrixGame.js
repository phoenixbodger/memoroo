/**
 * Memory Matrix (Grid Recall) Game
 */
import { shuffle } from '../../utils/shuffle.js'
import { formatTime, GameTimeControl, getTimerDurationMs, CountdownTimer } from '../../utils/timer.js'
import { audio } from '../../utils/audio.js'
import { storage } from '../../utils/storage.js'
import { Modal } from '../../shared/Modal.js'
import { getRoundCount } from '../setupConfig.js'
import { statRowsHtml, showRoundSummary } from '../roundsUI.js'
import { DIFFICULTIES } from './constants.js'
import { MatrixBoard } from './MatrixBoard.js'

export class MatrixGame {
  constructor(options = {}) {
    this.container = options.container
    this.onBack = options.onBack
    this.onChangeSettings = options.onChangeSettings || (() => {})
    this.onStats = options.onStats

    this.settings = options.settings || { difficulty: 'easy', timer: { type: 'none', minutes: 0 } }
    this.difficulty = this.settings.difficulty
    this.totalRounds = getRoundCount(this.settings.rounds)
    this.currentRound = 1
    this.roundResults = []
    this.size = 3
    this.pattern = []
    this.playerPattern = []
    this.level = 0
    this.phase = 'showing'
    this.correctTiles = 0
    this.totalTiles = 0
    this.timedOut = false

    this.showTimer = null
    this.mainTimer = new GameTimeControl({ limitMs: getTimerDurationMs(this.settings.timer) })

    this.board = new MatrixBoard(this.handleTileClick.bind(this))

    this.elements = {}
  }

  async init() {
    this.render()
    this.bindEvents()
    this.newGame()
  }

  render() {
    this.container.innerHTML = ''
    this.container.className = 'game-view matrix-game'

    let html = ''
    html += '<header class="game-header">'
    html += '<div class="game-stats">'
    if (this.totalRounds > 1) {
      html += '<div class="stat-item"><span class="stat-value" id="round">1/' + this.totalRounds + '</span><span class="stat-label">Round</span></div>'
    }
    html += '<div class="stat-item"><span class="stat-value" id="level">1</span><span class="stat-label">Level</span></div>'
    html += '<div class="stat-item"><span class="stat-value" id="accuracy">100%</span><span class="stat-label">Accuracy</span></div>'
    html += '<div class="stat-item"><span class="stat-value" id="timer">00:00</span><span class="stat-label">' + (this.mainTimer.isTimed() ? 'Time Left' : 'Time') + '</span></div>'
    html += '</div>'
    html += '<h1 class="game-title">Memory Matrix</h1>'
    html += '<div class="game-controls">'
    html += '<button class="btn btn-secondary" id="settings-btn" aria-label="Change settings" title="Change settings">&#9881;</button>'
    html += '<button class="btn btn-secondary" id="restart-btn" aria-label="Restart game" title="Restart">&#8635;</button>'
    html += '</div>'
    html += '</header>'
    html += '<div class="game-instructions" id="instructions"><strong>How to play:</strong> Watch which tiles light up, then click all of the highlighted tiles. Order doesn\'t matter. Grid grows each level!</div>'
    html += '<div class="level-indicator">'
    html += '<span class="level-label">Grid:</span>'
    html += '<span class="level-value" id="grid-size">3x3</span>'
    html += '<div class="progress-bar" id="progress-bar"><div class="progress-fill" style="width: 0%"></div></div>'
    html += '</div>'
    html += '<div id="board-container"></div>'
    this.container.innerHTML = html

    this.elements = {
      level: this.container.querySelector('#level'),
      accuracy: this.container.querySelector('#accuracy'),
      timer: this.container.querySelector('#timer'),
      round: this.container.querySelector('#round'),
      settingsBtn: this.container.querySelector('#settings-btn'),
      restartBtn: this.container.querySelector('#restart-btn'),
      instructions: this.container.querySelector('#instructions'),
      gridSize: this.container.querySelector('#grid-size'),
      progressBar: this.container.querySelector('#progress-bar .progress-fill'),
      boardContainer: this.container.querySelector('#board-container')
    }

    this.elements.boardContainer.appendChild(this.board.render(this.size))
  }

  bindEvents() {
    this.elements.restartBtn.addEventListener('click', () => this.newGame())
    this.elements.settingsBtn.addEventListener('click', () => this.onChangeSettings())
    this.mainTimer.onTick = (displayMs, elapsedMs, isTimed) => {
      this.elements.timer.textContent = formatTime(displayMs)
    }
    this.mainTimer.onExpire = () => this.handleTimeUp()
  }

  newGame() {
    this.currentRound = 1
    this.roundResults = []
    this.startRound()
  }

  startRound() {
    this.level = 0
    this.correctTiles = 0
    this.totalTiles = 0
    this.phase = 'showing'
    this.timedOut = false
    this.size = DIFFICULTIES[this.difficulty].startSize

    if (this.elements.round) this.elements.round.textContent = this.currentRound + '/' + this.totalRounds
    this.elements.level.textContent = '1'
    this.elements.accuracy.textContent = '100%'
    this.elements.timer.textContent = this.mainTimer.isTimed() ? formatTime(this.mainTimer.limitMs) : '00:00'
    this.elements.gridSize.textContent = this.size + 'x' + this.size
    this.elements.progressBar.style.width = '0%'
    this.elements.instructions.innerHTML = '<strong>How to play:</strong> Watch which tiles light up, then click all of the highlighted tiles. Order doesn\'t matter. Grid grows each level!'

    this.mainTimer.reset()
    this.mainTimer.start()

    this.board.destroy()
    this.elements.boardContainer.appendChild(this.board.render(this.size))

    this.nextLevel()
  }

  nextLevel() {
    this.level++
    this.playerPattern = []
    this.phase = 'showing'
    this.board.setAllDisabled(true)
    this.board.reset()

    this.elements.level.textContent = this.level
    this.elements.instructions.textContent = 'Watch the pattern...'

    const config = DIFFICULTIES[this.difficulty]
    const totalTiles = this.size * this.size
    const patternLength = Math.max(3, Math.floor(totalTiles * config.patternDensity))
    const indices = []
    for (let i = 0; i < totalTiles; i++) indices.push(i)
    this.pattern = shuffle(indices).slice(0, patternLength)

    this.board.showPattern(this.pattern)

    this.showTimer = new CountdownTimer(config.showTime,
      () => {},
      () => this.startInputPhase()
    )
    this.showTimer.start()
  }

  startInputPhase() {
    this.phase = 'input'
    this.board.clearPattern()
    this.board.setAllDisabled(false)
    this.elements.instructions.textContent = 'Recreate the pattern!'
  }

  handleTileClick(index) {
    if (this.phase !== 'input') return

    // Ignore tiles that have already been selected this round
    if (this.playerPattern.includes(index)) return

    this.playerPattern.push(index)
    const tile = this.board.getTile(index)

    // All highlighted tiles light up at once, so order doesn't matter.
    // Any tile that was part of the pattern is a correct choice.
    const isCorrect = this.pattern.includes(index)

    this.totalTiles++
    if (isCorrect) {
      this.correctTiles++
      tile.setState('correct')
      audio.play('match')
    } else {
      tile.setState('incorrect')
      audio.play('error')

      // Reveal any tiles the player missed
      this.pattern.forEach((patternIndex) => {
        const patternTile = this.board.getTile(patternIndex)
        if (patternTile.state !== 'correct') patternTile.setState('correct')
      })

      setTimeout(() => this.gameOver(), 1500)
      return
    }

    const progress = (this.playerPattern.length / this.pattern.length) * 100
    this.elements.progressBar.style.width = progress + '%'

    if (this.playerPattern.length === this.pattern.length) {
      this.levelComplete()
    }
  }

  levelComplete() {
    this.phase = 'showing'
    this.board.setAllDisabled(true)
    this.elements.instructions.textContent = 'Level ' + this.level + ' complete!'
    this.elements.progressBar.style.width = '0%'

    const config = DIFFICULTIES[this.difficulty]
    if (this.level % 2 === 0 && this.size < config.maxSize) {
      this.size++
      this.elements.gridSize.textContent = this.size + 'x' + this.size
      this.board.destroy()
      this.elements.boardContainer.appendChild(this.board.render(this.size))
    }

    setTimeout(() => this.nextLevel(), 1500)
  }

  gameOver() {
    this.phase = 'complete'
    this.mainTimer.stop()
    if (this.showTimer) this.showTimer.stop()

    audio.play('error')

    const accuracy = this.totalTiles > 0 ? this.correctTiles / this.totalTiles : 0
    const isNewHighLevel = this.level > (storage.getStats('matrix').highestLevel || 0)
    const isNewBestAccuracy = accuracy > (storage.getStats('matrix').bestAccuracy || 0)

    // Single round: keep the original end-of-game flow exactly as it was.
    if (this.totalRounds <= 1) {
      this.updateStats()

      setTimeout(() => {
        let content = '<div class="win-stats">'
        content += '<div class="stat-row"><span>Level Reached:</span><strong>' + this.level + '</strong>'
        content += isNewHighLevel ? '<span class="badge new-record">New Record!</span>' : ''
        content += '</div>'
        content += '<div class="stat-row"><span>Accuracy:</span><strong>' + Math.round(accuracy * 100) + '%</strong>'
        content += isNewBestAccuracy ? '<span class="badge new-record">New Record!</span>' : ''
        content += '</div>'
        content += '<div class="stat-row"><span>Grid Size:</span><strong>' + this.size + 'x' + this.size + '</strong></div>'
        content += '<div class="stat-row"><span>Difficulty:</span><strong>' + DIFFICULTIES[this.difficulty].label + '</strong></div>'
        content += '</div>'

        new Modal({
          title: this.timedOut ? 'Time\'s Up!' : 'Game Over',
          content: content,
          actions: [
            { label: 'Try Again', className: 'primary', handler: () => this.newGame() },
            { label: 'Change Settings', handler: () => this.onChangeSettings() },
            { label: 'Back to Menu', handler: () => this.onBack() }
          ]
        }).open()
      }, 500)
      return
    }

    // Multi-round: record this attempt, then continue or finish.
    this.roundResults.push({
      round: this.currentRound,
      level: this.level,
      accuracy,
      correctTiles: this.correctTiles,
      timedOut: this.timedOut
    })
    this.recordRoundBest(accuracy)

    const rows = [
      { label: 'Level Reached', value: this.level, badge: isNewHighLevel ? 'New Record!' : '' },
      { label: 'Accuracy', value: Math.round(accuracy * 100) + '%', badge: isNewBestAccuracy ? 'New Record!' : '' },
      { label: 'Difficulty', value: DIFFICULTIES[this.difficulty].label }
    ]

    const isLastRound = this.currentRound >= this.totalRounds
    setTimeout(() => {
      if (!isLastRound) {
        showRoundSummary({
          round: this.currentRound,
          totalRounds: this.totalRounds,
          rows,
          onNext: () => {
            this.currentRound++
            this.startRound()
          }
        })
      } else {
        this.showFinalSummary()
      }
    }, 500)
  }

  recordRoundBest(accuracy) {
    const stats = storage.getStats('matrix')
    const updates = {}
    if (this.level > (stats.highestLevel || 0)) updates.highestLevel = this.level
    if (accuracy > (stats.bestAccuracy || 0)) updates.bestAccuracy = accuracy
    if (Object.keys(updates).length) storage.updateStats('matrix', updates)
  }

  showFinalSummary() {
    const stats = storage.getStats('matrix')
    const roundsPlayed = this.roundResults.length
    const totalCorrect = this.roundResults.reduce((s, r) => s + (r.correctTiles || 0), 0)
    const bestLevel = this.roundResults.reduce((m, r) => Math.max(m, r.level || 0), 0)
    const avgAccuracy = roundsPlayed > 0
      ? this.roundResults.reduce((s, r) => s + (r.accuracy || 0), 0) / roundsPlayed
      : 0

    storage.updateStats('matrix', {
      gamesPlayed: (stats.gamesPlayed || 0) + 1,
      totalCorrect: (stats.totalCorrect || 0) + totalCorrect
    })

    const rows = [
      { label: 'Rounds Played', value: roundsPlayed },
      { label: 'Best Level', value: bestLevel },
      { label: 'Average Accuracy', value: Math.round(avgAccuracy * 100) + '%' }
    ]
    this.roundResults.forEach(r => {
      rows.push({
        label: 'Round ' + r.round,
        value: 'Level ' + r.level + ' · ' + Math.round(r.accuracy * 100) + '%' + (r.timedOut ? ' · Time\'s Up' : '')
      })
    })
    rows.push({ label: 'Difficulty', value: DIFFICULTIES[this.difficulty].label })

    new Modal({
      title: 'All Rounds Complete!',
      content: '<div class="win-stats">' + statRowsHtml(rows) + '</div>',
      actions: [
        { label: 'Try Again', className: 'primary', handler: () => this.newGame() },
        { label: 'Change Settings', handler: () => this.onChangeSettings() },
        { label: 'Back to Menu', handler: () => this.onBack() }
      ]
    }).open()
  }

  handleTimeUp() {
    if (this.phase === 'complete') return
    this.timedOut = true
    this.gameOver()
  }

  updateStats() {
    const stats = storage.getStats('matrix')
    const accuracy = this.totalTiles > 0 ? this.correctTiles / this.totalTiles : 0

    const updates = { gamesPlayed: (stats.gamesPlayed || 0) + 1, totalCorrect: (stats.totalCorrect || 0) + this.correctTiles }

    if (this.level > (stats.highestLevel || 0)) {
      updates.highestLevel = this.level
    }

    if (accuracy > (stats.bestAccuracy || 0)) {
      updates.bestAccuracy = accuracy
    }

    storage.updateStats('matrix', updates)
  }

  destroy() {
    this.mainTimer.stop()
    if (this.showTimer) this.showTimer.stop()
    this.board.destroy()
    this.container.innerHTML = ''
  }
}