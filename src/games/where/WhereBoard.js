/**
 * Where Is It? Board Component
 */
import { WhereCard } from './WhereCard.js'

export class WhereBoard {
  constructor(onCardClick) {
    this.onCardClick = onCardClick
    this.cards = []
    this.container = null
  }

  render(cardsData, config = {}) {
    this.cards.forEach(card => card.destroy())
    this.cards = []

    const cols = config.cols || 4
    const rows = config.rows || Math.max(1, Math.ceil((cardsData.length || cols) / cols))

    this.container = document.createElement('div')
    this.container.className = 'where-board'

    this.gridElement = document.createElement('div')
    this.gridElement.className = 'game-grid'
    this.gridElement.setAttribute('role', 'grid')
    this.gridElement.setAttribute('aria-label', 'Game board')
    // Drive the layout from the actual deck shape so custom sizes work too.
    this.gridElement.style.gridTemplateColumns = `repeat(${cols}, 1fr)`
    this.gridElement.style.setProperty('--cols', cols)
    // Fit the deck to BOTH the width and height of the board area.
    this.gridElement.style.width = `min(100cqw, calc(100cqh * ${cols} / ${rows}))`

    cardsData.forEach((cardData, index) => {
      const card = new WhereCard(cardData, index, this.onCardClick)
      this.cards.push(card)
      this.gridElement.appendChild(card.render())
    })

    this.container.appendChild(this.gridElement)
    return this.container
  }

  getCard(index) {
    return this.cards[index]
  }

  revealAll() {
    this.cards.forEach(card => card.reveal())
  }

  hideAll() {
    this.cards.forEach(card => card.hide())
  }

  setAllDisabled(disabled) {
    this.cards.forEach(card => card.setDisabled(disabled))
  }

  destroy() {
    this.cards.forEach(card => card.destroy())
    this.cards = []
    this.container?.remove()
    this.container = null
    this.gridElement = null
  }
}