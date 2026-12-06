/**
 * Classic Game Board
 */
import { ClassicCard } from './ClassicCard.js'

export class ClassicBoard {
  constructor(onCardClick) {
    this.onCardClick = onCardClick
    this.cards = []
    this.container = null
    this.gridElement = null
  }

  render(cardsData, cols = 4) {
    // Destroy existing cards
    this.cards.forEach(card => card.destroy())
    this.cards = []

    const total = cardsData.length
    const safeCols = Math.max(1, cols)
    const rows = Math.max(1, Math.ceil(total / safeCols))

    this.container = document.createElement('div')
    this.container.className = 'classic-board'

    this.gridElement = document.createElement('div')
    this.gridElement.className = 'game-grid'
    this.gridElement.setAttribute('role', 'grid')
    this.gridElement.setAttribute('aria-label', 'Game board')

    // Grid shape is driven by the chosen columns/rows (supports custom levels).
    this.gridElement.style.gridTemplateColumns = `repeat(${safeCols}, 1fr)`
    this.gridElement.style.setProperty('--cols', safeCols)
    this.gridElement.style.setProperty('--rows', rows)
    // Fit both width and height so non-square grids (e.g. 10×2) never overflow.
    this.gridElement.style.width = `min(100cqw, calc(100cqh * ${safeCols} / ${rows}))`

    cardsData.forEach((cardData, index) => {
      const card = new ClassicCard(cardData, index, this.onCardClick)
      this.cards.push(card)
      this.gridElement.appendChild(card.render())
    })

    this.container.appendChild(this.gridElement)
    return this.container
  }

  updateCard(index, cardData) {
    const card = this.cards[index]
    if (card) {
      card.data = cardData
      card.updateElement()
    }
  }

  flipCard(index) {
    this.cards[index]?.flip()
  }

  unflipCard(index) {
    this.cards[index]?.unflip()
  }

  setCardMatched(index) {
    this.cards[index]?.setMatched()
  }

  showCardError(index) {
    this.cards[index]?.showError()
  }

  setCardsDisabled(disabled) {
    this.cards.forEach(card => card.setDisabled(disabled))
  }

  getCard(index) {
    return this.cards[index]
  }

  destroy() {
    this.cards.forEach(card => card.destroy())
    this.cards = []
    this.container?.remove()
    this.container = null
    this.gridElement = null
  }
}