/**
 * What Changed? (Spot the Swap) Game
 */
import { shuffle } from '../../utils/shuffle.js'
import { formatTime, GameTimeControl, CountdownTimer } from '../../utils/timer.js'
import { audio } from '../../utils/audio.js'
import { burstConfetti } from '../../utils/confetti.js'
import { storage } from '../../utils/storage.js'
import { Modal } from '../../shared/Modal.js'
import { getRoundCount } from '../setupConfig.js'
import { statRowsHtml, showRoundSummary } from '../roundsUI.js'
import { DIFFICULTIES, EMOJI_SETS, getPreviewTimeMs, getChangesCount, CUSTOM_DEFAULTS } from './constants.js'
import { ChangedBoard } from './ChangedBoard.js'

export class ChangedGame {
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
    this.tiles = []
    this.changedIndices = []
    this.phase = 'viewing'
    this.foundChanges = 0
    this.totalChanges = 0
    this.attempts = 0
    this.score = 0
    this.timedOut = false
    // Whether the player isn't told how many changes there are (the "Random
    // number" setting). When hidden they only ever learn there's "at least one
    // more" until every change has been found.
    this.changesHidden = false
    this.findMessage = null

    this.viewTimer = null
    this.findTimer = null
    // The setup "timer" sets how long the grid is shown (see getPreviewTimeMs),
    // so the game itself is untimed and the clock just counts elapsed time.
    this.mainTimer = new GameTimeControl({ limitMs: null })

    this.board = new ChangedBoard(this.handleTileClick.bind(this))

    this.elements = {}
  }

  // Resolve the grid dimensions for the current difficulty (handles "custom").
  getGridConfig() {
    if (this.difficulty === 'custom') {
      const rows = this.settings.customRows || CUSTOM_DEFAULTS.rows
      const cols = this.settings.customCols || CUSTOM_DEFAULTS.cols
      return { rows, cols, label: `${cols}×${rows}`, viewTime: DIFFICULTIES.custom.viewTime, timeLimit: DIFFICULTIES.custom.timeLimit }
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
    this.container.className = 'game-view changed-game'

    let html = ''
    html += '<header class="game-header">'
    html += '<div class="game-stats">'
    if (this.totalRounds > 1) {
      html += '<div class="stat-item"><span class="stat-value" id="round">1/' + this.totalRounds + '</span><span class="stat-label">Round</span></div>'
    }
    html += '<div class="stat-item"><span class="stat-value" id="score">0</span><span class="stat-label">Score</span></div>'
    html += '<div class="stat-item"><span class="stat-value" id="timer">00:00</span><span class="stat-label">' + (this.mainTimer.isTimed() ? 'Time Left' : 'Time') + '</span></div>'
    html += '<div class="stat-item"><span class="stat-value" id="found">0/0</span><span class="stat-label">Found</span></div>'
    html += '</div>'
    html += '<h1 class="game-title">What Changed?</h1>'
    html += '<div class="game-controls">'
    html += '<button class="btn btn-secondary" id="settings-btn" aria-label="Change settings" title="Change settings">&#9881;</button>'
    html += '<button class="btn btn-secondary" id="restart-btn" aria-label="Restart game" title="Restart">&#8635;</button>'
    html += '</div>'
    html += '</header>'
    html += '<div class="game-instructions" id="instructions"><strong>How to play:</strong> Memorize the grid, then spot what changed after the curtain drops!</div>'
    html += '<div class="changed-phase viewing" id="phase-indicator">Memorize the grid...</div>'
    html += '<div id="board-container"></div>'
    this.container.innerHTML = html

    this.elements = {
      score: this.container.querySelector('#score'),
      timer: this.container.querySelector('#timer'),
      found: this.container.querySelector('#found'),
      round: this.container.querySelector('#round'),
      settingsBtn: this.container.querySelector('#settings-btn'),
      restartBtn: this.container.querySelector('#restart-btn'),
      phaseIndicator: this.container.querySelector('#phase-indicator'),
      boardContainer: this.container.querySelector('#board-container')
    }

    this.elements.boardContainer.appendChild(this.board.render(this.tiles, this.getGridConfig()))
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
    this.phase = 'viewing'
    this.foundChanges = 0
    this.totalChanges = 0
    this.attempts = 0
    this.score = 0
    this.changedIndices = []
    this.timedOut = false
    // The "Random number" setting hides the total from the player.
    this.changesHidden = !!(this.settings.changes && this.settings.changes.type === 'random')
    this.findMessage = null

    if (this.elements.round) this.elements.round.textContent = this.currentRound + '/' + this.totalRounds
    this.elements.score.textContent = '0'
    this.elements.timer.textContent = this.mainTimer.isTimed() ? formatTime(this.mainTimer.limitMs) : '00:00'
    this.elements.found.textContent = this.changesHidden ? '0' : '0/0'
    this.elements.phaseIndicator.textContent = 'Memorize the grid...'
    this.elements.phaseIndicator.className = 'changed-phase viewing'

    const config = this.getGridConfig()
    const totalTiles = config.rows * config.cols
    // How many changes to spot is chosen on the setup screen ("Number of
    // changes"); never more than the number of tiles on the board. For the
    // "Random number" option getChangesCount returns a fresh hidden count.
    this.totalChanges = Math.min(getChangesCount(this.settings.changes), totalTiles)

    // Fill the board with faces from the pool. Cycling through the pool guards
    // against ever rendering fewer tiles than the grid needs.
    const deck = shuffle(EMOJI_SETS)
    this.tiles = []
    for (let i = 0; i < totalTiles; i++) {
      this.tiles.push({ id: i, value: deck[i % deck.length], matched: false })
    }

    this.board.destroy()
    this.elements.boardContainer.appendChild(this.board.render(this.tiles, config))

    this.mainTimer.reset()
    this.mainTimer.start()

    // How long the grid stays visible is chosen via the setup "Preview time".
    const previewTimeMs = getPreviewTimeMs(this.settings.timer) || config.viewTime
    this.viewTimer = new CountdownTimer(previewTimeMs,
      (remaining) => {
        const seconds = Math.ceil(remaining / 1000)
        this.elements.phaseIndicator.textContent = 'Memorize... ' + seconds + 's'
      },
      () => this.startCurtainPhase()
    )
    this.viewTimer.start()
  }

  startCurtainPhase() {
    this.phase = 'curtain'
    this.board.openAllCurtains()
    this.elements.phaseIndicator.textContent = 'Curtain dropping...'
    this.elements.phaseIndicator.className = 'changed-phase curtain'

    setTimeout(() => {
      this.makeChanges()
      this.startFindingPhase()
    }, 1000)
  }

  makeChanges() {
    const availableIndices = this.tiles.map((t, i) => i)

    // Pick `totalChanges` tiles that currently show distinct faces, so every
    // chosen tile genuinely changes and the board keeps unique faces.
    const order = shuffle(availableIndices)
    const indices = []
    const usedValues = new Set()
    for (const i of order) {
      if (usedValues.has(this.tiles[i].value)) continue
      usedValues.add(this.tiles[i].value)
      indices.push(i)
      if (indices.length === this.totalChanges) break
    }
    this.changedIndices = indices

    if (indices.length <= 1) {
      // A single change: recolour the tile with a face not already on the board.
      if (indices.length === 0) return
      const index = indices[0]
      const inUse = new Set(this.tiles.map(t => t.value))
      const fresh = EMOJI_SETS.filter(e => !inUse.has(e))
      const pool = fresh.length ? fresh : EMOJI_SETS.filter(e => e !== this.tiles[index].value)
      const newValue = shuffle(pool)[0]
      this.tiles[index].value = newValue
      this.board.getTile(index).updateContent(newValue)
      return
    }

    // Multiple changes: rotate the faces among the chosen tiles so each one
    // changes while the board's faces stay a permutation of the originals.
    const values = indices.map(i => this.tiles[i].value)
    indices.forEach((tileIndex, i) => {
      const next = values[(i + 1) % values.length]
      this.tiles[tileIndex].value = next
      this.board.getTile(tileIndex).updateContent(next)
    })
  }

  startFindingPhase() {
    this.phase = 'finding'
    this.board.closeAllCurtains()
    this.board.setAllDisabled(false)
    this.board.resetSelection()

    if (this.changesHidden) {
      // The player isn't told how many changes there are. For a single change
      // we just ask them to find it; for several we only ever promise "at least
      // one more" and keep that same message until every change is found.
      this.findMessage = this.totalChanges > 1
        ? "There's at least one more change to find!"
        : 'Find the change!'
      this.elements.phaseIndicator.textContent = this.findMessage
      this.elements.found.textContent = String(this.foundChanges)
    } else {
      this.findMessage = null
      this.elements.phaseIndicator.textContent = 'Find ' + this.totalChanges + ' change' + (this.totalChanges > 1 ? 's' : '') + '!'
      this.elements.found.textContent = '0/' + this.totalChanges
    }
    this.elements.phaseIndicator.className = 'changed-phase finding'

    const config = this.getGridConfig()
    this.findTimer = new CountdownTimer(config.timeLimit,
      (remaining) => {
        const seconds = Math.ceil(remaining / 1000)
        this.elements.phaseIndicator.textContent = this.changesHidden
          ? this.findMessage + ' ' + seconds + 's'
          : 'Find changes! ' + seconds + 's'
      },
      () => this.handleTimeout()
    )
    this.findTimer.start()
  }

  handleTileClick(index) {
    if (this.phase !== 'finding') return
    if (this.findTimer) this.findTimer.stop()

    this.attempts++
    const isChanged = this.changedIndices.indexOf(index) !== -1
    const tile = this.board.getTile(index)

    if (isChanged) {
      audio.play('match')
      this.foundChanges++
      tile.showCorrect()
      this.score += 100

      this.elements.score.textContent = this.score
      this.elements.found.textContent = this.changesHidden
        ? String(this.foundChanges)
        : (this.foundChanges + '/' + this.totalChanges)

      if (this.foundChanges === this.totalChanges) {
        this.roundComplete()
      } else {
        setTimeout(() => {
          if (this.findTimer) this.findTimer.start()
        }, 500)
      }
    } else {
      audio.play('error')
      tile.showIncorrect()
      this.score = Math.max(0, this.score - 25)
      this.elements.score.textContent = this.score

      setTimeout(() => {
        if (this.findTimer) this.findTimer.start()
      }, 500)
    }
  }

  handleTimeout() {
    if (this.phase !== 'finding') return
    this.roundComplete()
  }

  roundComplete() {
    this.phase = 'complete'
    this.mainTimer.stop()
    if (this.viewTimer) this.viewTimer.stop()
    if (this.findTimer) this.findTimer.stop()

    audio.play('win')
    burstConfetti({ particleCount: 100 })

    // Single round: keep the original end-of-game flow exactly as it was.
    if (this.totalRounds <= 1) {
      this.updateStats()

      const isNewBestScore = this.score > (storage.getStats('changed').bestScore ? storage.getStats('changed').bestScore[this.difficulty] || 0 : 0)
      const isNewBestTime = this.isNewBestTime()

      setTimeout(() => {
        let content = '<div class="win-stats">'
        content += '<div class="stat-row"><span>Changes Found:</span><strong>' + this.foundChanges + '/' + this.totalChanges + '</strong></div>'
        content += '<div class="stat-row"><span>Attempts:</span><strong>' + this.attempts + '</strong></div>'
        content += '<div class="stat-row"><span>Score:</span><strong>' + this.score + '</strong>'
        content += isNewBestScore ? '<span class="badge new-record">New Record!</span>' : ''
        content += '</div>'
        content += '<div class="stat-row"><span>Time:</span><strong>' + formatTime(this.mainTimer.getElapsed(), true) + '</strong>'
        content += isNewBestTime ? '<span class="badge new-record">New Record!</span>' : ''
        content += '</div>'
        content += '<div class="stat-row"><span>Difficulty:</span><strong>' + this.difficultyLabel() + '</strong></div>'
        content += '</div>'

        new Modal({
          title: 'Round Complete!',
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

    // Multi-round: record this board, then continue or finish.
    const isNewBestScore = this.score > (storage.getStats('changed').bestScore ? storage.getStats('changed').bestScore[this.difficulty] || 0 : 0)

    this.roundResults.push({
      round: this.currentRound,
      found: this.foundChanges,
      total: this.totalChanges,
      attempts: this.attempts,
      score: this.score,
      time: this.mainTimer.getElapsed()
    })
    this.recordRoundBest()

    const rows = [
      { label: 'Changes Found', value: this.foundChanges + '/' + this.totalChanges },
      { label: 'Score', value: this.score, badge: isNewBestScore ? 'New Record!' : '' },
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

  recordRoundBest() {
    const stats = storage.getStats('changed')
    const diffKey = this.difficulty
    const elapsed = this.mainTimer.getElapsed()
    const updates = {}

    if (!stats.bestTime || !stats.bestTime[diffKey] || elapsed < stats.bestTime[diffKey]) {
      updates.bestTime = Object.assign({}, stats.bestTime, { [diffKey]: elapsed })
    }
    if (!stats.bestScore || !stats.bestScore[diffKey] || this.score > stats.bestScore[diffKey]) {
      updates.bestScore = Object.assign({}, stats.bestScore, { [diffKey]: this.score })
    }

    if (Object.keys(updates).length) storage.updateStats('changed', updates)
  }

  showFinalSummary() {
    const stats = storage.getStats('changed')
    const roundsPlayed = this.roundResults.length
    const totalScore = this.roundResults.reduce((s, r) => s + (r.score || 0), 0)
    const totalFound = this.roundResults.reduce((s, r) => s + (r.found || 0), 0)
    const totalChanges = this.roundResults.reduce((s, r) => s + (r.total || 0), 0)
    const totalTime = this.roundResults.reduce((s, r) => s + (r.time || 0), 0)

    storage.updateStats('changed', {
      gamesPlayed: (stats.gamesPlayed || 0) + 1,
      totalWins: (stats.totalWins || 0) + 1
    })

    const rows = [
      { label: 'Rounds Played', value: roundsPlayed },
      { label: 'Total Score', value: totalScore },
      { label: 'Changes Found', value: totalFound + '/' + totalChanges },
      { label: 'Total Time', value: formatTime(totalTime, true) }
    ]
    this.roundResults.forEach(r => {
      rows.push({
        label: 'Round ' + r.round,
        value: r.found + '/' + r.total + ' · ' + r.score + ' pts'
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

  updateStats() {
    const stats = storage.getStats('changed')
    const diffKey = this.difficulty
    const elapsed = this.mainTimer.getElapsed()

    const updates = { gamesPlayed: (stats.gamesPlayed || 0) + 1, totalWins: (stats.totalWins || 0) + 1 }

    if (!stats.bestTime || !stats.bestTime[diffKey] || elapsed < stats.bestTime[diffKey]) {
      updates.bestTime = Object.assign({}, stats.bestTime, { [diffKey]: elapsed })
    }

    if (!stats.bestScore || !stats.bestScore[diffKey] || this.score > stats.bestScore[diffKey]) {
      updates.bestScore = Object.assign({}, stats.bestScore, { [diffKey]: this.score })
    }

    storage.updateStats('changed', updates)
  }

  isNewBestTime() {
    const stats = storage.getStats('changed')
    const best = stats.bestTime ? stats.bestTime[this.difficulty] : undefined
    return !best || this.mainTimer.getElapsed() < best
  }

  handleTimeUp() {
    if (this.phase === 'complete') return
    this.phase = 'complete'
    this.timedOut = true
    this.mainTimer.stop()
    if (this.viewTimer) this.viewTimer.stop()
    if (this.findTimer) this.findTimer.stop()
    this.board.setAllDisabled(true)
    audio.play('error')

    const stats = storage.getStats('changed')
    storage.updateStats('changed', { gamesPlayed: (stats.gamesPlayed || 0) + 1 })

    setTimeout(() => {
      let content = '<div class="win-stats">'
      content += '<div class="stat-row"><span>Result:</span><strong>Time\'s Up</strong></div>'
      content += '<div class="stat-row"><span>Changes Found:</span><strong>' + this.foundChanges + '/' + this.totalChanges + '</strong></div>'
      content += '<div class="stat-row"><span>Score:</span><strong>' + this.score + '</strong></div>'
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

  destroy() {
    this.mainTimer.stop()
    if (this.viewTimer) this.viewTimer.stop()
    if (this.findTimer) this.findTimer.stop()
    this.board.destroy()
    this.container.innerHTML = ''
  }
}