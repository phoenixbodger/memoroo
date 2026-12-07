/**
 * Simon Says / Sequence Memory Game
 */
import { formatTime, GameTimeControl, getTimerDurationMs } from '../../utils/timer.js'
import { audio } from '../../utils/audio.js'
import { storage } from '../../utils/storage.js'
import { Modal } from '../../shared/Modal.js'
import { getRoundCount } from '../setupConfig.js'
import { statRowsHtml, showRoundSummary } from '../roundsUI.js'
import { DIFFICULTIES } from './constants.js'
import { SimonBoard } from './SimonBoard.js'

export class SimonGame {
  constructor(options = {}) {
    this.container = options.container
    this.onBack = options.onBack
    this.onChangeSettings = options.onChangeSettings || (() => {})
    this.onStats = options.onStats

    this.settings = options.settings || { difficulty: 'easy', timer: { type: 'none', minutes: 0 } }
    this.difficulty = this.settings.difficulty
    this.config = DIFFICULTIES[this.difficulty] || DIFFICULTIES.easy
    this.gridSize = this.config.size
    this.poolSize = this.gridSize * this.gridSize
    this.totalRounds = getRoundCount(this.settings.rounds)
    this.currentRound = 1
    this.roundResults = []
    this.sequence = []
    this.playerSequence = []
    this.level = 0
    this.score = 0
    this.gamePhase = 'idle'
    this.canInput = false
    this.currentSpeed = 800
    this.timedOut = false

    this.timer = new GameTimeControl({ limitMs: getTimerDurationMs(this.settings.timer) })
    this.board = new SimonBoard(this.handlePadClick.bind(this), this.gridSize)

    this.elements = {}
  }

  async init() {
    this.render()
    this.bindEvents()
    this.newGame()
  }

  render() {
    this.container.innerHTML = ''
    this.container.className = 'game-view simon-game'

    let html = ''
    html += '<header class="game-header">'
    html += '<div class="game-stats">'
    if (this.totalRounds > 1) {
      html += '<div class="stat-item"><span class="stat-value" id="round">1/' + this.totalRounds + '</span><span class="stat-label">Round</span></div>'
    }
    html += '<div class="stat-item"><span class="stat-value" id="level">1</span><span class="stat-label">Level</span></div>'
    html += '<div class="stat-item"><span class="stat-value" id="score">0</span><span class="stat-label">Score</span></div>'
    html += '<div class="stat-item"><span class="stat-value" id="timer">00:00</span><span class="stat-label">' + (this.timer.isTimed() ? 'Time Left' : 'Time') + '</span></div>'
    html += '</div>'
    html += '<h1 class="game-title">Simon Says</h1>'
    html += '<div class="game-controls">'
    html += '<button class="btn btn-secondary" id="settings-btn" aria-label="Change settings" title="Change settings">&#9881;</button>'
    html += '<button class="btn btn-secondary" id="restart-btn" aria-label="Restart game" title="Restart">&#8635;</button>'
    html += '</div>'
    html += '</header>'
    html += '<div class="game-instructions" id="instructions"><strong>How to play:</strong> Watch the sequence, then repeat it by clicking the pads. Each level adds one more step!</div>'
    html += '<div class="level-indicator">'
    html += '<span class="level-label">Sequence:</span>'
    html += '<span class="level-value" id="sequence-display">&mdash;</span>'
    html += '<div class="progress-bar" id="progress-bar"><div class="progress-fill" style="width: 0%"></div></div>'
    html += '</div>'
    html += '<div id="board-container"></div>'
    this.container.innerHTML = html

    this.elements = {
      level: this.container.querySelector('#level'),
      score: this.container.querySelector('#score'),
      timer: this.container.querySelector('#timer'),
      round: this.container.querySelector('#round'),
      settingsBtn: this.container.querySelector('#settings-btn'),
      restartBtn: this.container.querySelector('#restart-btn'),
      instructions: this.container.querySelector('#instructions'),
      sequenceDisplay: this.container.querySelector('#sequence-display'),
      progressBar: this.container.querySelector('#progress-bar .progress-fill'),
      boardContainer: this.container.querySelector('#board-container')
    }

    this.elements.boardContainer.appendChild(this.board.render())
  }

  bindEvents() {
    this.elements.restartBtn.addEventListener('click', () => this.newGame())
    this.elements.settingsBtn.addEventListener('click', () => this.onChangeSettings())
    this.timer.onTick = (displayMs, elapsedMs, isTimed) => {
      this.elements.timer.textContent = formatTime(displayMs)
    }
    this.timer.onExpire = () => this.handleTimeUp()
  }

  newGame() {
    this.currentRound = 1
    this.roundResults = []
    this.startRound()
  }

  startRound() {
    this.sequence = []
    this.playerSequence = []
    this.level = 0
    this.score = 0
    this.gamePhase = 'idle'
    this.canInput = false

    const config = DIFFICULTIES[this.difficulty]
    this.currentSpeed = config.speed

    this.timedOut = false
    if (this.elements.round) this.elements.round.textContent = this.currentRound + '/' + this.totalRounds
    this.elements.level.textContent = '1'
    this.elements.score.textContent = '0'
    this.elements.timer.textContent = this.timer.isTimed() ? formatTime(this.timer.limitMs) : '00:00'
    this.elements.sequenceDisplay.textContent = '\u2014'
    this.elements.progressBar.style.width = '0%'
    this.elements.instructions.innerHTML = '<strong>How to play:</strong> Watch the sequence, then repeat it by clicking the pads. Each level adds one more step!'

    this.timer.reset()
    this.timer.start()
    this.nextLevel()
  }

  async nextLevel() {
    this.level++
    this.playerSequence = []
    this.gamePhase = 'showing'
    this.canInput = false
    // Block input while the sequence plays, but don't dim the pads so the
    // lights remain easy to see.
    this.board.setDisabled(true, false)

    this.elements.level.textContent = this.level
    this.elements.sequenceDisplay.textContent = this.level
    this.elements.instructions.textContent = 'Watch carefully...'

    this.sequence.push(Math.floor(Math.random() * this.poolSize))

    await this.showSequence()

    this.gamePhase = 'input'
    this.canInput = true
    this.board.setDisabled(false)
    this.elements.instructions.textContent = 'Your turn! Repeat the sequence.'
  }

  async showSequence() {
    for (let i = 0; i < this.sequence.length; i++) {
      const index = this.sequence[i]
      const pad = this.board.getPad(index)
      if (pad) {
        pad.element.classList.add('lit')
        audio.playSimonPad(pad.data.freq)
        await new Promise(r => setTimeout(r, this.currentSpeed))
        pad.element.classList.remove('lit')
        await new Promise(r => setTimeout(r, this.currentSpeed / 2))
      }
    }
  }

  handlePadClick(index) {
    if (!this.canInput || this.gamePhase !== 'input') return

    const pad = this.board.getPad(index)
    if (pad) {
      pad.element.classList.add('lit')
      audio.playSimonPad(pad.data.freq)
      setTimeout(() => pad.element.classList.remove('lit'), 200)
    }

    this.playerSequence.push(index)

    const currentStep = this.playerSequence.length - 1
    if (this.playerSequence[currentStep] !== this.sequence[currentStep]) {
      this.gameOver()
      return
    }

    const progress = ((currentStep + 1) / this.sequence.length) * 100
    this.elements.progressBar.style.width = progress + '%'

    if (this.playerSequence.length === this.sequence.length) {
      this.levelComplete()
    }
  }

  levelComplete() {
    this.canInput = false
    this.board.setDisabled(true)

    const config = DIFFICULTIES[this.difficulty]
    const speedBonus = Math.max(0, (config.speed - this.currentSpeed) * 2)
    this.score += this.level * 100 + speedBonus
    this.elements.score.textContent = this.score

    this.currentSpeed = Math.max(config.minSpeed, this.currentSpeed - config.speedIncrement)

    this.elements.instructions.textContent = 'Level ' + this.level + ' complete! Get ready for level ' + (this.level + 1) + '...'

    setTimeout(() => this.nextLevel(), 1500)
  }

  gameOver() {
    this.canInput = false
    this.board.setDisabled(true)
    this.gamePhase = 'gameover'
    this.timer.stop()

    audio.play('error')

    const config = DIFFICULTIES[this.difficulty]

    // Single round: keep the original end-of-game flow exactly as it was.
    if (this.totalRounds <= 1) {
      this.updateStats()

      const isNewHighScore = this.score > (storage.getStats('simon').bestScore || 0)
      const isNewHighLevel = this.level > (storage.getStats('simon').highestLevel || 0)

      setTimeout(() => {
        let content = '<div class="win-stats">'
        content += '<div class="stat-row"><span>Level Reached:</span><strong>' + this.level + '</strong>'
        content += isNewHighLevel ? '<span class="badge new-record">New Record!</span>' : ''
        content += '</div>'
        content += '<div class="stat-row"><span>Score:</span><strong>' + this.score + '</strong>'
        content += isNewHighScore ? '<span class="badge new-record">New Record!</span>' : ''
        content += '</div>'
        content += '<div class="stat-row"><span>Difficulty:</span><strong>' + config.label + '</strong></div>'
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
    const isNewHighScore = this.score > (storage.getStats('simon').bestScore || 0)
    const isNewHighLevel = this.level > (storage.getStats('simon').highestLevel || 0)

    this.roundResults.push({ round: this.currentRound, level: this.level, score: this.score, timedOut: this.timedOut })
    this.recordRoundBest()

    const rows = [
      { label: 'Level Reached', value: this.level, badge: isNewHighLevel ? 'New Record!' : '' },
      { label: 'Score', value: this.score, badge: isNewHighScore ? 'New Record!' : '' },
      { label: 'Difficulty', value: config.label }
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

  recordRoundBest() {
    const stats = storage.getStats('simon')
    const updates = {}
    if (this.level > (stats.highestLevel || 0)) updates.highestLevel = this.level
    if (this.score > (stats.bestScore || 0)) updates.bestScore = this.score
    if (Object.keys(updates).length) storage.updateStats('simon', updates)
  }

  showFinalSummary() {
    const stats = storage.getStats('simon')
    const roundsPlayed = this.roundResults.length
    const totalRoundScore = this.roundResults.reduce((s, r) => s + (r.score || 0), 0)
    const bestLevel = this.roundResults.reduce((m, r) => Math.max(m, r.level || 0), 0)
    const bestScore = this.roundResults.reduce((m, r) => Math.max(m, r.score || 0), 0)

    storage.updateStats('simon', {
      gamesPlayed: (stats.gamesPlayed || 0) + 1,
      totalScore: (stats.totalScore || 0) + totalRoundScore
    })

    const rows = [
      { label: 'Rounds Played', value: roundsPlayed },
      { label: 'Total Score', value: totalRoundScore },
      { label: 'Best Level', value: bestLevel },
      { label: 'Best Round Score', value: bestScore }
    ]
    this.roundResults.forEach(r => {
      rows.push({
        label: 'Round ' + r.round,
        value: 'Level ' + r.level + ' · ' + r.score + ' pts' + (r.timedOut ? ' · Time\'s Up' : '')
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
    if (this.gamePhase === 'gameover') return
    this.timedOut = true
    this.gameOver()
  }

  updateStats() {
    const stats = storage.getStats('simon')
    const updates = { gamesPlayed: (stats.gamesPlayed || 0) + 1, totalScore: (stats.totalScore || 0) + this.score }

    if (this.level > (stats.highestLevel || 0)) {
      updates.highestLevel = this.level
    }

    if (this.score > (stats.bestScore || 0)) {
      updates.bestScore = this.score
    }

    storage.updateStats('simon', updates)
  }

  destroy() {
    this.timer.stop()
    this.board.destroy()
    this.container.innerHTML = ''
  }
}