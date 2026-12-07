/**
 * Classic Card Matching Game
 */
import { createPairs, shuffle } from '../../utils/shuffle.js'
import { formatTime, GameTimeControl, getTimerDurationMs } from '../../utils/timer.js'
import { audio } from '../../utils/audio.js'
import { burstConfetti } from '../../utils/confetti.js'
import { storage } from '../../utils/storage.js'
import { Modal } from '../../shared/Modal.js'
import { getRoundCount } from '../setupConfig.js'
import { statRowsHtml, showRoundSummary } from '../roundsUI.js'
import { ClassicBoard } from './ClassicBoard.js'
import {
  DIFFICULTIES,
  EMOJI_SETS,
  CUSTOM_DEFAULTS
} from './constants.js'

export class ClassicGame {
  constructor(options = {}) {
    this.container = options.container
    this.onBack = options.onBack
    this.onChangeSettings = options.onChangeSettings || (() => {})
    this.onStats = options.onStats

    this.settings = options.settings || {
      difficulty: 'easy',
      customRows: CUSTOM_DEFAULTS.rows,
      customCols: CUSTOM_DEFAULTS.cols,
      timer: { type: 'none', minutes: 0 }
    }

    this.difficulty = this.settings.difficulty
    this.customRows = this.settings.customRows || CUSTOM_DEFAULTS.rows
    this.customCols = this.settings.customCols || CUSTOM_DEFAULTS.cols
    this.pairs = DIFFICULTIES[this.difficulty] ? DIFFICULTIES[this.difficulty].pairs : (this.customRows * this.customCols) / 2
    this.totalRounds = getRoundCount(this.settings.rounds)
    this.currentRound = 1
    this.roundResults = []
    this.cards = []
    this.flippedIndices = []
    this.matchedIndices = []
    this.moves = 0
    this.gameStarted = false
    this.gameWon = false
    this.canFlip = true

    this.timer = new GameTimeControl({ limitMs: getTimerDurationMs(this.settings.timer) })
    this.board = new ClassicBoard(this.handleCardClick.bind(this))

    this.elements = {}
  }

  async init() {
    this.render()
    this.bindEvents()
    this.newGame()
  }

  render() {
    this.container.innerHTML = ''
    this.container.className = 'game-view classic-game'

    let html = ''
    html += '<header class="game-header">'
    html += '<div class="game-stats">'
    if (this.totalRounds > 1) {
      html += '<div class="stat-item"><span class="stat-value" id="round">1/' + this.totalRounds + '</span><span class="stat-label">Round</span></div>'
    }
    html += '<div class="stat-item"><span class="stat-value" id="moves">0</span><span class="stat-label">Moves</span></div>'
    html += '<div class="stat-item"><span class="stat-value" id="timer">00:00</span><span class="stat-label">' + (this.timer.isTimed() ? 'Time Left' : 'Time') + '</span></div>'
    html += '<div class="stat-item"><span class="stat-value" id="pairs">0/0</span><span class="stat-label">Pairs</span></div>'
    html += '</div>'
    html += '<h1 class="game-title">Classic Memory</h1>'
    html += '<div class="game-controls">'
    html += '<button class="btn btn-secondary" id="settings-btn" aria-label="Change settings" title="Change settings">&#9881;</button>'
    html += '<button class="btn btn-secondary" id="restart-btn" aria-label="Restart game" title="Restart">&#8635;</button>'
    html += '</div>'
    html += '</header>'
    html += '<div class="game-instructions"><strong>How to play:</strong> Flip two cards at a time to find matching pairs. Match all pairs to win!</div>'
    html += '<div id="board-container"></div>'
    this.container.innerHTML = html

    this.elements = {
      moves: this.container.querySelector('#moves'),
      timer: this.container.querySelector('#timer'),
      pairs: this.container.querySelector('#pairs'),
      round: this.container.querySelector('#round'),
      settingsBtn: this.container.querySelector('#settings-btn'),
      restartBtn: this.container.querySelector('#restart-btn'),
      boardContainer: this.container.querySelector('#board-container')
    }

    this.elements.boardContainer.appendChild(this.board.render(this.cards, this.getConfig().cols))
  }

  bindEvents() {
    this.elements.restartBtn.addEventListener('click', () => this.newGame())
    this.elements.settingsBtn.addEventListener('click', () => this.onChangeSettings())
    this.timer.onTick = (displayMs, elapsedMs, isTimed) => {
      this.elements.timer.textContent = formatTime(displayMs, !isTimed)
    }
    this.timer.onExpire = () => this.handleTimeUp()
  }

  getConfig() {
    if (this.difficulty === 'custom') {
      return {
        rows: this.customRows,
        cols: this.customCols,
        pairs: (this.customRows * this.customCols) / 2,
        label: this.customRows + '×' + this.customCols + ' (Custom)',
        timeLimit: null
      }
    }
    return DIFFICULTIES[this.difficulty]
  }

  newGame() {
    this.currentRound = 1
    this.roundResults = []
    this.startRound()
  }

  startRound() {
    this.flippedIndices = []
    this.matchedIndices = []
    this.moves = 0
    this.gameStarted = false
    this.gameWon = false
    this.canFlip = true

    if (this.elements.round) this.elements.round.textContent = this.currentRound + '/' + this.totalRounds

    const config = this.getConfig()
    this.pairs = config.pairs
    const emojis = shuffle(EMOJI_SETS).slice(0, config.pairs)
    this.cards = createPairs(emojis, 2)

    this.elements.moves.textContent = '0'
    this.elements.timer.textContent = this.timer.isTimed() ? formatTime(this.timer.limitMs) : '00:00.00'
    this.elements.pairs.textContent = '0/' + config.pairs

    this.board.destroy()
    this.elements.boardContainer.appendChild(this.board.render(this.cards, config.cols))

    this.timer.reset()
  }

  handleCardClick(index) {
    if (!this.canFlip) return
    if (this.flippedIndices.indexOf(index) !== -1) return
    if (this.matchedIndices.indexOf(index) !== -1) return

    const card = this.cards[index]
    if (!card || card.matched) return

    if (!this.gameStarted) {
      this.gameStarted = true
      this.timer.start()
    }

    audio.play('flip')
    this.board.flipCard(index)
    this.flippedIndices.push(index)

    if (this.flippedIndices.length === 2) {
      this.moves++
      this.elements.moves.textContent = this.moves
      this.canFlip = false

      const firstIdx = this.flippedIndices[0]
      const secondIdx = this.flippedIndices[1]
      const firstCard = this.cards[firstIdx]
      const secondCard = this.cards[secondIdx]

      if (firstCard.value === secondCard.value) {
        audio.play('match')
        this.matchedIndices.push(firstIdx, secondIdx)
        this.cards[firstIdx].matched = true
        this.cards[secondIdx].matched = true

        this.board.setCardMatched(firstIdx)
        this.board.setCardMatched(secondIdx)

        this.elements.pairs.textContent = (this.matchedIndices.length / 2) + '/' + this.pairs

        this.flippedIndices = []
        this.canFlip = true

        if (this.matchedIndices.length === this.cards.length) {
          this.handleWin()
        }
      } else {
        audio.play('error')
        setTimeout(() => {
          this.board.unflipCard(firstIdx)
          this.board.unflipCard(secondIdx)
          this.board.showCardError(firstIdx)
          this.board.showCardError(secondIdx)
          this.flippedIndices = []
          this.canFlip = true
        }, 1000)
      }
    }
  }

  handleWin() {
    this.gameWon = true
    this.timer.stop()
    this.canFlip = false

    const elapsed = this.timer.getElapsed()
    const config = this.getConfig()

    // Single round: keep the original end-of-game flow exactly as it was.
    if (this.totalRounds <= 1) {
      this.updateStats(elapsed)
      burstConfetti({ particleCount: 150 })
      audio.play('win')

      const bestTime = this.getBestTime()
      const bestMoves = this.getBestMoves()
      const isNewTimeRecord = !bestTime || elapsed < bestTime
      const isNewMoveRecord = !bestMoves || this.moves < bestMoves

      setTimeout(() => {
        let content = '<div class="win-stats">'
        content += '<div class="stat-row"><span>Time:</span><strong>' + formatTime(elapsed, true) + '</strong>'
        content += isNewTimeRecord ? '<span class="badge new-record">New Record!</span>' : ''
        content += '</div>'
        content += '<div class="stat-row"><span>Moves:</span><strong>' + this.moves + '</strong>'
        content += isNewMoveRecord ? '<span class="badge new-record">New Record!</span>' : ''
        content += '</div>'
        content += '<div class="stat-row"><span>Difficulty:</span><strong>' + config.label + '</strong></div>'
        content += '</div>'

        new Modal({
          title: 'You Won!',
          content: content,
          actions: [
            { label: 'Play Again', className: 'primary', handler: () => this.newGame() },
            { label: 'Change Settings', handler: () => this.onChangeSettings() },
            { label: 'Back to Menu', handler: () => this.onBack() }
          ]
        }).open()
      }, 500)
      return
    }

    // Multi-round: record this round, then continue or finish.
    const bestTime = this.getBestTime()
    const bestMoves = this.getBestMoves()
    const isNewTimeRecord = !bestTime || elapsed < bestTime
    const isNewMoveRecord = !bestMoves || this.moves < bestMoves

    burstConfetti({ particleCount: 150 })
    audio.play('win')

    this.advanceRound([
      { label: 'Time', value: formatTime(elapsed, true), badge: isNewTimeRecord ? 'New Record!' : '' },
      { label: 'Moves', value: this.moves, badge: isNewMoveRecord ? 'New Record!' : '' },
      { label: 'Difficulty', value: config.label }
    ], { won: true, time: elapsed })
  }

  handleTimeUp() {
    if (this.gameWon) return
    this.gameWon = true
    this.canFlip = false
    this.timer.stop()
    audio.play('error')

    const elapsed = this.timer.getElapsed()
    const config = this.getConfig()
    const matchedPairs = this.matchedIndices.length / 2

    // Single round: keep the original end-of-game flow exactly as it was.
    if (this.totalRounds <= 1) {
      const stats = storage.getStats('classic')
      storage.updateStats('classic', { gamesPlayed: (stats.gamesPlayed || 0) + 1 })

      setTimeout(() => {
        let content = '<div class="win-stats">'
        content += '<div class="stat-row"><span>Result:</span><strong>Time\'s Up</strong></div>'
        content += '<div class="stat-row"><span>Pairs Found:</span><strong>' + matchedPairs + '/' + this.pairs + '</strong></div>'
        content += '<div class="stat-row"><span>Moves:</span><strong>' + this.moves + '</strong></div>'
        content += '<div class="stat-row"><span>Time Played:</span><strong>' + formatTime(elapsed, true) + '</strong></div>'
        content += '<div class="stat-row"><span>Difficulty:</span><strong>' + config.label + '</strong></div>'
        content += '</div>'

        new Modal({
          title: 'Time\'s Up!',
          content: content,
          actions: [
            { label: 'Play Again', className: 'primary', handler: () => this.newGame() },
            { label: 'Change Settings', handler: () => this.onChangeSettings() },
            { label: 'Back to Menu', handler: () => this.onBack() }
          ]
        }).open()
      }, 400)
      return
    }

    // Multi-round: the round's timer ran out, so this round is a loss.
    this.advanceRound([
      { label: 'Result', value: 'Time\'s Up' },
      { label: 'Pairs Found', value: matchedPairs + '/' + this.pairs },
      { label: 'Difficulty', value: config.label }
    ], { won: false, time: elapsed })
  }

  // Record the round that just ended, then show the next-round or final summary.
  advanceRound(rows, { won, time } = {}) {
    this.roundResults.push({ round: this.currentRound, won: !!won, time: time || 0, moves: this.moves })
    if (won && time !== undefined) this.recordRoundBest(time)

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

  recordRoundBest(elapsed) {
    const stats = storage.getStats('classic')
    const diffKey = this.difficulty
    const updates = {}

    if (!stats.bestTime || !stats.bestTime[diffKey] || elapsed < stats.bestTime[diffKey]) {
      updates.bestTime = Object.assign({}, stats.bestTime, { [diffKey]: elapsed })
    }
    if (!stats.bestMoves || !stats.bestMoves[diffKey] || this.moves < stats.bestMoves[diffKey]) {
      updates.bestMoves = Object.assign({}, stats.bestMoves, { [diffKey]: this.moves })
    }

    if (Object.keys(updates).length) storage.updateStats('classic', updates)
  }

  showFinalSummary() {
    const stats = storage.getStats('classic')
    const roundsPlayed = this.roundResults.length
    const roundsWon = this.roundResults.filter(r => r.won).length
    const allWon = roundsPlayed === this.totalRounds && roundsWon === this.totalRounds
    const totalMoves = this.roundResults.reduce((s, r) => s + (r.moves || 0), 0)
    const totalTime = this.roundResults.reduce((s, r) => s + (r.time || 0), 0)

    const updates = { gamesPlayed: (stats.gamesPlayed || 0) + 1 }
    if (allWon) updates.totalWins = (stats.totalWins || 0) + 1
    storage.updateStats('classic', updates)

    const rows = [
      { label: 'Rounds Won', value: roundsWon + '/' + roundsPlayed },
      { label: 'Total Moves', value: totalMoves },
      { label: 'Total Time', value: formatTime(totalTime, true) }
    ]
    this.roundResults.forEach(r => {
      rows.push({
        label: 'Round ' + r.round,
        value: r.won ? formatTime(r.time, true) + ' · ' + r.moves + ' moves' : 'Time\'s Up · ' + r.moves + ' moves'
      })
    })
    rows.push({ label: 'Difficulty', value: this.getConfig().label })

    new Modal({
      title: allWon ? 'All Rounds Complete!' : 'Game Over',
      content: '<div class="win-stats">' + statRowsHtml(rows) + '</div>',
      actions: [
        { label: 'Play Again', className: 'primary', handler: () => this.newGame() },
        { label: 'Change Settings', handler: () => this.onChangeSettings() },
        { label: 'Back to Menu', handler: () => this.onBack() }
      ]
    }).open()
  }

  updateStats(elapsed) {
    const stats = storage.getStats('classic')
    const diffKey = this.difficulty

    const updates = { gamesPlayed: (stats.gamesPlayed || 0) + 1, totalWins: (stats.totalWins || 0) + 1 }

    if (!stats.bestTime || !stats.bestTime[diffKey] || elapsed < stats.bestTime[diffKey]) {
      updates.bestTime = Object.assign({}, stats.bestTime, { [diffKey]: elapsed })
    }

    if (!stats.bestMoves || !stats.bestMoves[diffKey] || this.moves < stats.bestMoves[diffKey]) {
      updates.bestMoves = Object.assign({}, stats.bestMoves, { [diffKey]: this.moves })
    }

    storage.updateStats('classic', updates)
  }

  getBestTime() {
    const stats = storage.getStats('classic')
    return stats.bestTime ? stats.bestTime[this.difficulty] : undefined
  }

  getBestMoves() {
    const stats = storage.getStats('classic')
    return stats.bestMoves ? stats.bestMoves[this.difficulty] : undefined
  }

  destroy() {
    this.timer.stop()
    this.board.destroy()
    this.container.innerHTML = ''
  }
}