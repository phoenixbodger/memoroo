/**
 * Classic Card Matching Game
 */
import { createPairs, shuffle } from '../../utils/shuffle.js'
import { Timer, formatTime } from '../../utils/timer.js'
import { audio } from '../../utils/audio.js'
import { burstConfetti } from '../../utils/confetti.js'
import { storage } from '../../utils/storage.js'
import { Modal } from '../../shared/Modal.js'
import { ClassicBoard } from './ClassicBoard.js'
import { DifficultySelect } from '../../components/DifficultySelect.js'
import { DIFFICULTIES, EMOJI_SETS } from './constants.js'

export class ClassicGame {
  constructor(options = {}) {
    this.container = options.container
    this.onBack = options.onBack
    this.onStats = options.onStats

    this.difficulty = 'easy'
    this.cards = []
    this.flippedIndices = []
    this.matchedIndices = []
    this.moves = 0
    this.gameStarted = false
    this.gameWon = false
    this.canFlip = true

    this.timer = new Timer()
    this.board = new ClassicBoard(this.handleCardClick.bind(this))
    this.difficultySelect = new DifficultySelect({
      difficulty: this.difficulty,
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
    this.container.className = 'game-view classic-game'

    let html = ''
    html += '<header class="game-header">'
    html += '<div class="game-stats">'
    html += '<div class="stat-item"><span class="stat-value" id="moves">0</span><span class="stat-label">Moves</span></div>'
    html += '<div class="stat-item"><span class="stat-value" id="timer">00:00</span><span class="stat-label">Time</span></div>'
    html += '<div class="stat-item"><span class="stat-value" id="pairs">0/0</span><span class="stat-label">Pairs</span></div>'
    html += '</div>'
    html += '<h1 class="game-title">Classic Memory</h1>'
    html += '<div class="game-controls"><button class="btn btn-secondary" id="restart-btn" aria-label="Restart game">&#8635;</button></div>'
    html += '</header>'
    html += '<div class="game-instructions"><strong>How to play:</strong> Flip two cards at a time to find matching pairs. Match all pairs to win!</div>'
    html += '<div id="board-container"></div>'
    html += '<div class="difficulty-select-container" style="margin-top: 1.5rem;"></div>'
    this.container.innerHTML = html

    this.elements = {
      moves: this.container.querySelector('#moves'),
      timer: this.container.querySelector('#timer'),
      pairs: this.container.querySelector('#pairs'),
      restartBtn: this.container.querySelector('#restart-btn'),
      boardContainer: this.container.querySelector('#board-container'),
      difficultyContainer: this.container.querySelector('.difficulty-select-container')
    }

    this.elements.difficultyContainer.appendChild(this.difficultySelect.render())
    this.elements.boardContainer.appendChild(this.board.render(this.cards))
  }

  bindEvents() {
    this.elements.restartBtn.addEventListener('click', () => this.newGame())
    this.timer.onTick = (elapsed) => {
      this.elements.timer.textContent = formatTime(elapsed, true)
    }
  }

  setDifficulty(difficulty) {
    if (difficulty === this.difficulty) return
    this.difficulty = difficulty
    this.newGame()
  }

  newGame() {
    this.flippedIndices = []
    this.matchedIndices = []
    this.moves = 0
    this.gameStarted = false
    this.gameWon = false
    this.canFlip = true

    const config = DIFFICULTIES[this.difficulty]
    const emojis = shuffle(EMOJI_SETS).slice(0, config.pairs)
    this.cards = createPairs(emojis, 2)

    this.elements.moves.textContent = '0'
    this.elements.timer.textContent = '00:00.00'
    this.elements.pairs.textContent = '0/' + config.pairs

    this.board.destroy()
    this.elements.boardContainer.appendChild(this.board.render(this.cards))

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

        this.elements.pairs.textContent = (this.matchedIndices.length / 2) + '/' + DIFFICULTIES[this.difficulty].pairs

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

    const elapsed = this.timer.getTime()
    const config = DIFFICULTIES[this.difficulty]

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
          { label: 'Back to Menu', handler: () => this.onBack() }
        ]
      }).open()
    }, 500)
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
    this.difficultySelect.destroy()
    this.container.innerHTML = ''
  }
}