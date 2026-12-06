/**
 * What Changed? (Spot the Swap) Game
 */
import { shuffle } from '../../utils/shuffle.js'
import { formatTime, GameTimeControl, getTimerDurationMs, CountdownTimer } from '../../utils/timer.js'
import { audio } from '../../utils/audio.js'
import { burstConfetti } from '../../utils/confetti.js'
import { storage } from '../../utils/storage.js'
import { Modal } from '../../shared/Modal.js'
import { DIFFICULTIES, EMOJI_SETS } from './constants.js'
import { ChangedBoard } from './ChangedBoard.js'

export class ChangedGame {
  constructor(options = {}) {
    this.container = options.container
    this.onBack = options.onBack
    this.onChangeSettings = options.onChangeSettings || (() => {})
    this.onStats = options.onStats

    this.settings = options.settings || { difficulty: 'easy', timer: { type: 'none', minutes: 0 } }
    this.difficulty = this.settings.difficulty
    this.tiles = []
    this.changedIndices = []
    this.phase = 'viewing'
    this.foundChanges = 0
    this.totalChanges = 0
    this.attempts = 0
    this.score = 0
    this.timedOut = false

    this.viewTimer = null
    this.findTimer = null
    this.mainTimer = new GameTimeControl({ limitMs: getTimerDurationMs(this.settings.timer) })

    this.board = new ChangedBoard(this.handleTileClick.bind(this))

    this.elements = {}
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
      settingsBtn: this.container.querySelector('#settings-btn'),
      restartBtn: this.container.querySelector('#restart-btn'),
      phaseIndicator: this.container.querySelector('#phase-indicator'),
      boardContainer: this.container.querySelector('#board-container')
    }

    this.elements.boardContainer.appendChild(this.board.render(this.tiles))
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
    this.phase = 'viewing'
    this.foundChanges = 0
    this.totalChanges = 0
    this.attempts = 0
    this.score = 0
    this.changedIndices = []
    this.timedOut = false

    this.elements.score.textContent = '0'
    this.elements.timer.textContent = this.mainTimer.isTimed() ? formatTime(this.mainTimer.limitMs) : '00:00'
    this.elements.found.textContent = '0/0'
    this.elements.phaseIndicator.textContent = 'Memorize the grid...'
    this.elements.phaseIndicator.className = 'changed-phase viewing'

    const config = DIFFICULTIES[this.difficulty]
    const totalTiles = config.rows * config.cols
    this.totalChanges = config.changes

    const emojis = shuffle(EMOJI_SETS).slice(0, totalTiles)
    this.tiles = []
    for (let i = 0; i < emojis.length; i++) {
      this.tiles.push({ id: i, value: emojis[i], matched: false })
    }

    this.board.destroy()
    this.elements.boardContainer.appendChild(this.board.render(this.tiles))

    this.mainTimer.reset()
    this.mainTimer.start()

    this.viewTimer = new CountdownTimer(config.viewTime,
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
    const config = DIFFICULTIES[this.difficulty]
    const availableIndices = this.tiles.map((t, i) => i)

    if (config.changes === 1) {
      const changeIndex = Math.floor(Math.random() * availableIndices.length)
      this.changedIndices = [changeIndex]
      const current = this.tiles[changeIndex].value
      const candidates = EMOJI_SETS.filter(e => e !== current)
      const newValue = shuffle(candidates)[0]
      this.tiles[changeIndex].value = newValue
      this.board.getTile(changeIndex).updateContent(newValue)
    } else {
      const shuffled = shuffle(availableIndices.slice())
      const idx1 = shuffled[0]
      const idx2 = shuffled[1]
      this.changedIndices = [idx1, idx2]

      const temp = this.tiles[idx1].value
      this.tiles[idx1].value = this.tiles[idx2].value
      this.tiles[idx2].value = temp

      this.board.getTile(idx1).updateContent(this.tiles[idx1].value)
      this.board.getTile(idx2).updateContent(this.tiles[idx2].value)
    }
  }

  startFindingPhase() {
    this.phase = 'finding'
    this.board.closeAllCurtains()
    this.board.setAllDisabled(false)
    this.board.resetSelection()

    this.elements.phaseIndicator.textContent = 'Find ' + this.totalChanges + ' change' + (this.totalChanges > 1 ? 's' : '') + '!'
    this.elements.phaseIndicator.className = 'changed-phase finding'
    this.elements.found.textContent = '0/' + this.totalChanges

    const config = DIFFICULTIES[this.difficulty]
    this.findTimer = new CountdownTimer(config.timeLimit,
      (remaining) => {
        const seconds = Math.ceil(remaining / 1000)
        this.elements.phaseIndicator.textContent = 'Find changes! ' + seconds + 's'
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
      this.elements.found.textContent = this.foundChanges + '/' + this.totalChanges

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
      content += '<div class="stat-row"><span>Difficulty:</span><strong>' + DIFFICULTIES[this.difficulty].label + '</strong></div>'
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
      content += '<div class="stat-row"><span>Difficulty:</span><strong>' + DIFFICULTIES[this.difficulty].label + '</strong></div>'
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