/**
 * Simon Says / Sequence Memory Game
 */
import { Timer, formatTime } from '../../utils/timer.js'
import { audio } from '../../utils/audio.js'
import { storage } from '../../utils/storage.js'
import { Modal } from '../../shared/Modal.js'
import { DifficultySelect } from '../../components/DifficultySelect.js'
import { DIFFICULTIES } from './constants.js'
import { SimonBoard } from './SimonBoard.js'

export class SimonGame {
  constructor(options = {}) {
    this.container = options.container
    this.onBack = options.onBack
    this.onStats = options.onStats

    this.difficulty = 'easy'
    this.sequence = []
    this.playerSequence = []
    this.level = 0
    this.score = 0
    this.gamePhase = 'idle'
    this.canInput = false
    this.currentSpeed = 800

    this.timer = new Timer()
    this.board = new SimonBoard(this.handlePadClick.bind(this))
    this.difficultySelect = new DifficultySelect({
      difficulty: this.difficulty,
      difficulties: [
        { id: 'easy', label: 'Easy', description: 'Slower, shorter sequences', icon: '\u{1F7E2}' },
        { id: 'medium', label: 'Medium', description: 'Normal speed', icon: '\u{1F7E1}' },
        { id: 'hard', label: 'Hard', description: 'Faster, longer sequences', icon: '\u{1F534}' }
      ],
      onChange: (d) => this.setDifficulty(d)
    })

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
    html += '<div class="stat-item"><span class="stat-value" id="level">1</span><span class="stat-label">Level</span></div>'
    html += '<div class="stat-item"><span class="stat-value" id="score">0</span><span class="stat-label">Score</span></div>'
    html += '<div class="stat-item"><span class="stat-value" id="timer">00:00</span><span class="stat-label">Time</span></div>'
    html += '</div>'
    html += '<h1 class="game-title">Simon Says</h1>'
    html += '<div class="game-controls"><button class="btn btn-secondary" id="restart-btn" aria-label="Restart game">&#8635;</button></div>'
    html += '</header>'
    html += '<div class="game-instructions" id="instructions"><strong>How to play:</strong> Watch the sequence, then repeat it by clicking the pads. Each level adds one more step!</div>'
    html += '<div class="level-indicator">'
    html += '<span class="level-label">Sequence:</span>'
    html += '<span class="level-value" id="sequence-display">&mdash;</span>'
    html += '<div class="progress-bar" id="progress-bar"><div class="progress-fill" style="width: 0%"></div></div>'
    html += '</div>'
    html += '<div id="board-container" style="margin: 1.5rem 0;"></div>'
    html += '<div class="difficulty-select-container" style="margin-top: 1.5rem;"></div>'
    this.container.innerHTML = html

    this.elements = {
      level: this.container.querySelector('#level'),
      score: this.container.querySelector('#score'),
      timer: this.container.querySelector('#timer'),
      restartBtn: this.container.querySelector('#restart-btn'),
      instructions: this.container.querySelector('#instructions'),
      sequenceDisplay: this.container.querySelector('#sequence-display'),
      progressBar: this.container.querySelector('#progress-bar .progress-fill'),
      boardContainer: this.container.querySelector('#board-container'),
      difficultyContainer: this.container.querySelector('.difficulty-select-container')
    }

    this.elements.difficultyContainer.appendChild(this.difficultySelect.render())
    this.elements.boardContainer.appendChild(this.board.render())
  }

  bindEvents() {
    this.elements.restartBtn.addEventListener('click', () => this.newGame())
    this.timer.onTick = (elapsed) => {
      this.elements.timer.textContent = formatTime(elapsed)
    }
  }

  setDifficulty(difficulty) {
    if (difficulty === this.difficulty) return
    this.difficulty = difficulty
    this.newGame()
  }

  newGame() {
    this.sequence = []
    this.playerSequence = []
    this.level = 0
    this.score = 0
    this.gamePhase = 'idle'
    this.canInput = false

    const config = DIFFICULTIES[this.difficulty]
    this.currentSpeed = config.speed

    this.elements.level.textContent = '1'
    this.elements.score.textContent = '0'
    this.elements.timer.textContent = '00:00'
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
    this.board.setDisabled(true)

    this.elements.level.textContent = this.level
    this.elements.sequenceDisplay.textContent = this.level
    this.elements.instructions.textContent = 'Watch carefully...'

    this.sequence.push(Math.floor(Math.random() * 4))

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
        audio.playSimonPad(index)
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
      audio.playSimonPad(index)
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
    this.updateStats()

    const config = DIFFICULTIES[this.difficulty]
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
        title: 'Game Over',
        content: content,
        actions: [
          { label: 'Try Again', className: 'primary', handler: () => this.newGame() },
          { label: 'Back to Menu', handler: () => this.onBack() }
        ]
      }).open()
    }, 500)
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
    this.difficultySelect.destroy()
    this.container.innerHTML = ''
  }
}