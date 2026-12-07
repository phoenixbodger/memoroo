/**
 * Where Is It? Game - Memorize grid, then locate specific card
 */
import { shuffle } from '../../utils/shuffle.js'
import { formatTime, GameTimeControl, CountdownTimer } from '../../utils/timer.js'
import { audio } from '../../utils/audio.js'
import { burstConfetti } from '../../utils/confetti.js'
import { storage } from '../../utils/storage.js'
import { Modal } from '../../shared/Modal.js'
import { getRoundCount } from '../setupConfig.js'
import { statRowsHtml, showRoundSummary } from '../roundsUI.js'
import { DIFFICULTIES, EMOJI_SETS, CUSTOM_DEFAULTS, getDeckTimeMs } from './constants.js'
import { WhereBoard } from './WhereBoard.js'

export class WhereGame {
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
    this.cards = []
    this.targetIndex = -1
    this.targetCard = null
    this.phase = 'memorize'
    this.correctAnswers = 0
    this.totalQuestions = 0
    // Guards against double-counting a single question while feedback plays.
    this.locked = false

    this.memorizeTimer = null
    this.questionTimer = null
    // The setup "timer" sets how long the deck is shown (see getDeckTimeMs),
    // so the game itself is untimed and the clock just counts elapsed time.
    this.mainTimer = new GameTimeControl({ limitMs: null })

    this.board = new WhereBoard(this.handleCardClick.bind(this))

    this.elements = {}
  }

  // Resolve the grid dimensions for the current difficulty (handles "custom").
  getGridConfig() {
    if (this.difficulty === 'custom') {
      const rows = this.settings.customRows || CUSTOM_DEFAULTS.rows
      const cols = this.settings.customCols || CUSTOM_DEFAULTS.cols
      return { rows, cols, label: `${cols}×${rows}`, timeLimit: DIFFICULTIES.custom.timeLimit }
    }
    return DIFFICULTIES[this.difficulty] || DIFFICULTIES.easy
  }

  difficultyLabel() {
    if (this.difficulty === 'custom') return `Custom (${this.getGridConfig().label})`
    return DIFFICULTIES[this.difficulty] ? DIFFICULTIES[this.difficulty].label : this.difficulty
  }

  async init() {
    this.render()
    this.bindEvents()
    this.newGame()
  }

  render() {
    this.container.innerHTML = ''
    this.container.className = 'game-view where-game'

    let html = ''
    html += '<header class="game-header">'
    html += '<div class="game-stats">'
    if (this.totalRounds > 1) {
      html += '<div class="stat-item"><span class="stat-value" id="round">1/' + this.totalRounds + '</span><span class="stat-label">Round</span></div>'
    }
    html += '<div class="stat-item"><span class="stat-value" id="score">0</span><span class="stat-label">Correct</span></div>'
    html += '<div class="stat-item"><span class="stat-value" id="timer">00:00</span><span class="stat-label">' + (this.mainTimer.isTimed() ? 'Time Left' : 'Time') + '</span></div>'
    html += '<div class="stat-item"><span class="stat-value" id="accuracy">100%</span><span class="stat-label">Accuracy</span></div>'
    html += '</div>'
    html += '<h1 class="game-title">Where Is It?</h1>'
    html += '<div class="game-controls">'
    html += '<button class="btn btn-secondary" id="settings-btn" aria-label="Change settings" title="Change settings">&#9881;</button>'
    html += '<button class="btn btn-secondary" id="restart-btn" aria-label="Restart game" title="Restart">&#8635;</button>'
    html += '</div>'
    html += '</header>'
    html += '<div class="game-instructions" id="instructions"><strong>How to play:</strong> Memorize the grid, then find the target card when it appears!</div>'
    html += '<div class="where-phase memorize" id="phase-indicator">Memorize the cards...</div>'
    html += '<div class="target-display" id="target-display" style="display: none;">'
    html += '<div class="target-card" id="target-card"></div>'
    html += '</div>'
    html += '<div id="board-container"></div>'
    this.container.innerHTML = html

    this.elements = {
      score: this.container.querySelector('#score'),
      timer: this.container.querySelector('#timer'),
      accuracy: this.container.querySelector('#accuracy'),
      round: this.container.querySelector('#round'),
      settingsBtn: this.container.querySelector('#settings-btn'),
      restartBtn: this.container.querySelector('#restart-btn'),
      phaseIndicator: this.container.querySelector('#phase-indicator'),
      targetDisplay: this.container.querySelector('#target-display'),
      targetCard: this.container.querySelector('#target-card'),
      boardContainer: this.container.querySelector('#board-container')
    }

    this.elements.boardContainer.appendChild(this.board.render(this.cards, this.getGridConfig()))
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
    this.phase = 'memorize'
    this.correctAnswers = 0
    this.totalQuestions = 0
    this.locked = false
    this.targetIndex = -1
    this.targetCard = null

    this.timedOut = false
    if (this.elements.round) this.elements.round.textContent = this.currentRound + '/' + this.totalRounds
    this.elements.score.textContent = '0'
    this.elements.timer.textContent = this.mainTimer.isTimed() ? formatTime(this.mainTimer.limitMs) : '00:00'
    this.elements.accuracy.textContent = '100%'
    this.elements.phaseIndicator.textContent = 'Memorize the cards...'
    this.elements.phaseIndicator.className = 'where-phase memorize'
    this.elements.targetDisplay.style.display = 'none'

    const config = this.getGridConfig()
    const totalCards = config.rows * config.cols
    // Every card must be unique: a duplicated value would make the target
    // ambiguous (two tiles would match the prompt). EMOJI_SETS is sized so the
    // largest supported deck (MAX_DIMENSION × MAX_DIMENSION cards) still fills
    // with distinct faces.
    const emojis = shuffle(EMOJI_SETS).slice(0, totalCards)
    this.cards = emojis.map((emoji, i) => ({ id: emoji + '-' + i, value: emoji, matched: false }))

    this.board.destroy()
    this.elements.boardContainer.appendChild(this.board.render(this.cards, config))
    this.board.revealAll()

    this.mainTimer.reset()
    this.mainTimer.start()

    // How long the deck stays visible is chosen via the setup "Deck preview time".
    const deckTimeMs = Math.max(1000, getDeckTimeMs(this.settings.timer))
    this.memorizeTimer = new CountdownTimer(deckTimeMs,
      (remaining) => {
        const seconds = Math.ceil(remaining / 1000)
        this.elements.phaseIndicator.textContent = 'Memorize... ' + seconds + 's'
      },
      () => this.startQueryPhase()
    )
    this.memorizeTimer.start()
  }

  startQueryPhase() {
    this.phase = 'query'
    this.locked = false
    this.board.hideAll()
    this.board.setAllDisabled(false)

    this.targetIndex = Math.floor(Math.random() * this.cards.length)
    this.targetCard = this.cards[this.targetIndex]

    this.elements.targetCard.textContent = this.targetCard.value
    this.elements.targetDisplay.style.display = 'block'
    this.elements.phaseIndicator.textContent = 'Find the target card!'
    this.elements.phaseIndicator.className = 'where-phase query'

    const config = this.getGridConfig()
    this.questionTimer = new CountdownTimer(config.timeLimit,
      (remaining) => {
        const seconds = Math.ceil(remaining / 1000)
        this.elements.phaseIndicator.textContent = 'Find it! ' + seconds + 's'
      },
      () => this.handleTimeout()
    )
    this.questionTimer.start()
  }

  handleCardClick(index) {
    if (this.phase !== 'query' || this.locked) return
    // Lock while feedback plays and the next question is set up, so extra
    // clicks can't be counted twice. startQueryPhase clears the lock.
    this.locked = true
    if (this.questionTimer) this.questionTimer.stop()

    this.totalQuestions++
    const isCorrect = index === this.targetIndex
    const card = this.board.getCard(index)

    if (isCorrect) {
      audio.play('match')
      this.correctAnswers++
      card.showCorrect()
      this.elements.score.textContent = this.correctAnswers
      this.updateAccuracy()
      this.nextQuestion()
    } else {
      audio.play('error')
      card.showIncorrect()
      const targetCard = this.board.getCard(this.targetIndex)
      targetCard.setSelected(true)
      this.updateAccuracy()
      setTimeout(() => {
        targetCard.setSelected(false)
        this.nextQuestion()
      }, 1500)
    }
  }

  handleTimeout() {
    if (this.phase !== 'query' || this.locked) return
    this.locked = true
    this.totalQuestions++
    this.updateAccuracy()

    const targetCard = this.board.getCard(this.targetIndex)
    targetCard.setSelected(true)

    setTimeout(() => {
      targetCard.setSelected(false)
      this.nextQuestion()
    }, 2000)
  }

  nextQuestion() {
    if (this.totalQuestions >= 10) {
      this.gameComplete()
      return
    }
    setTimeout(() => {
      this.elements.targetDisplay.style.display = 'none'
      this.startQueryPhase()
    }, 1000)
  }

  updateAccuracy() {
    const accuracy = this.totalQuestions > 0 ? (this.correctAnswers / this.totalQuestions) * 100 : 100
    this.elements.accuracy.textContent = Math.round(accuracy) + '%'
  }

  gameComplete() {
    this.phase = 'complete'
    this.mainTimer.stop()
    if (this.memorizeTimer) this.memorizeTimer.stop()
    if (this.questionTimer) this.questionTimer.stop()

    const elapsed = this.mainTimer.getElapsed()
    const accuracy = this.totalQuestions > 0 ? this.correctAnswers / this.totalQuestions : 1

    audio.play('win')
    burstConfetti({ particleCount: 100 })

    // Single round: keep the original end-of-game flow exactly as it was.
    if (this.totalRounds <= 1) {
      this.updateStats(elapsed, accuracy)

      const isNewBestTime = this.isNewBestTime(elapsed)
      const isNewBestAccuracy = this.isNewBestAccuracy(accuracy)

      setTimeout(() => {
        let content = '<div class="win-stats">'
        content += '<div class="stat-row"><span>Correct:</span><strong>' + this.correctAnswers + '/10</strong></div>'
        content += '<div class="stat-row"><span>Accuracy:</span><strong>' + Math.round(accuracy * 100) + '%</strong>'
        content += isNewBestAccuracy ? '<span class="badge new-record">New Record!</span>' : ''
        content += '</div>'
        content += '<div class="stat-row"><span>Time:</span><strong>' + formatTime(elapsed, true) + '</strong>'
        content += isNewBestTime ? '<span class="badge new-record">New Record!</span>' : ''
        content += '</div>'
        content += '<div class="stat-row"><span>Difficulty:</span><strong>' + this.difficultyLabel() + '</strong></div>'
        content += '</div>'

        new Modal({
          title: 'Complete!',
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

    // Multi-round: record this set, then continue or finish.
    const isNewBestAccuracy = this.isNewBestAccuracy(accuracy)

    this.roundResults.push({
      round: this.currentRound,
      correct: this.correctAnswers,
      total: this.totalQuestions,
      accuracy,
      time: elapsed
    })
    this.recordRoundBest(elapsed, accuracy)

    const rows = [
      { label: 'Correct', value: this.correctAnswers + '/' + this.totalQuestions },
      { label: 'Accuracy', value: Math.round(accuracy * 100) + '%', badge: isNewBestAccuracy ? 'New Record!' : '' },
      { label: 'Difficulty', value: this.difficultyLabel() }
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

  recordRoundBest(elapsed, accuracy) {
    const stats = storage.getStats('where')
    const diffKey = this.difficulty
    const updates = {}

    if (!stats.bestTime || !stats.bestTime[diffKey] || elapsed < stats.bestTime[diffKey]) {
      updates.bestTime = Object.assign({}, stats.bestTime, { [diffKey]: elapsed })
    }
    if (!stats.bestAccuracy || !stats.bestAccuracy[diffKey] || accuracy > stats.bestAccuracy[diffKey]) {
      updates.bestAccuracy = Object.assign({}, stats.bestAccuracy, { [diffKey]: accuracy })
    }

    if (Object.keys(updates).length) storage.updateStats('where', updates)
  }

  showFinalSummary() {
    const stats = storage.getStats('where')
    const roundsPlayed = this.roundResults.length
    const totalCorrect = this.roundResults.reduce((s, r) => s + (r.correct || 0), 0)
    const totalQuestions = this.roundResults.reduce((s, r) => s + (r.total || 0), 0)
    const overallAccuracy = totalQuestions > 0 ? totalCorrect / totalQuestions : 0
    const totalTime = this.roundResults.reduce((s, r) => s + (r.time || 0), 0)

    storage.updateStats('where', {
      gamesPlayed: (stats.gamesPlayed || 0) + 1,
      totalCorrect: (stats.totalCorrect || 0) + totalCorrect
    })

    const rows = [
      { label: 'Rounds Played', value: roundsPlayed },
      { label: 'Total Correct', value: totalCorrect + '/' + totalQuestions },
      { label: 'Overall Accuracy', value: Math.round(overallAccuracy * 100) + '%' },
      { label: 'Total Time', value: formatTime(totalTime, true) }
    ]
    this.roundResults.forEach(r => {
      rows.push({
        label: 'Round ' + r.round,
        value: r.correct + '/' + r.total + ' · ' + Math.round(r.accuracy * 100) + '%'
      })
    })
    rows.push({ label: 'Difficulty', value: this.difficultyLabel() })

    new Modal({
      title: 'All Rounds Complete!',
      content: '<div class="win-stats">' + statRowsHtml(rows) + '</div>',
      actions: [
        { label: 'Play Again', className: 'primary', handler: () => this.newGame() },
        { label: 'Change Settings', handler: () => this.onChangeSettings() },
        { label: 'Back to Menu', handler: () => this.onBack() }
      ]
    }).open()
  }

  handleTimeUp() {
    if (this.phase === 'complete') return
    this.phase = 'complete'
    this.timedOut = true
    this.mainTimer.stop()
    if (this.memorizeTimer) this.memorizeTimer.stop()
    if (this.questionTimer) this.questionTimer.stop()
    this.board.setAllDisabled(true)
    audio.play('error')

    const stats = storage.getStats('where')
    storage.updateStats('where', { gamesPlayed: (stats.gamesPlayed || 0) + 1 })

    const accuracy = this.totalQuestions > 0 ? this.correctAnswers / this.totalQuestions : 0

    setTimeout(() => {
      let content = '<div class="win-stats">'
      content += '<div class="stat-row"><span>Result:</span><strong>Time\'s Up</strong></div>'
      content += '<div class="stat-row"><span>Correct:</span><strong>' + this.correctAnswers + '</strong></div>'
      content += '<div class="stat-row"><span>Accuracy:</span><strong>' + Math.round(accuracy * 100) + '%</strong></div>'
      content += '<div class="stat-row"><span>Difficulty:</span><strong>' + this.difficultyLabel() + '</strong></div>'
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
  }

  updateStats(elapsed, accuracy) {
    const stats = storage.getStats('where')
    const diffKey = this.difficulty

    const updates = {
      gamesPlayed: (stats.gamesPlayed || 0) + 1,
      totalCorrect: (stats.totalCorrect || 0) + this.correctAnswers
    }

    if (!stats.bestTime || !stats.bestTime[diffKey] || elapsed < stats.bestTime[diffKey]) {
      updates.bestTime = Object.assign({}, stats.bestTime, { [diffKey]: elapsed })
    }

    if (!stats.bestAccuracy || !stats.bestAccuracy[diffKey] || accuracy > stats.bestAccuracy[diffKey]) {
      updates.bestAccuracy = Object.assign({}, stats.bestAccuracy, { [diffKey]: accuracy })
    }

    storage.updateStats('where', updates)
  }

  isNewBestTime(elapsed) {
    const stats = storage.getStats('where')
    const best = stats.bestTime ? stats.bestTime[this.difficulty] : undefined
    return !best || elapsed < best
  }

  isNewBestAccuracy(accuracy) {
    const stats = storage.getStats('where')
    const best = stats.bestAccuracy ? stats.bestAccuracy[this.difficulty] : undefined
    return !best || accuracy > best
  }

  destroy() {
    this.mainTimer.stop()
    if (this.memorizeTimer) this.memorizeTimer.stop()
    if (this.questionTimer) this.questionTimer.stop()
    this.board.destroy()
    this.container.innerHTML = ''
  }
}