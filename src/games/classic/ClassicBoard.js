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

  render(cardsData) {
    // Destroy existing cards
    this.cards.forEach(card => card.destroy())
    this.cards = []
    
    this.container = document.createElement('div')
    this.container.className = 'classic-board'
    
    const difficulty = this.getDifficultyClass(cardsData.length)
    
    this.gridElement = document.createElement('div')
    this.gridElement.className = `game-grid ${difficulty}`
    this.gridElement.setAttribute('role', 'grid')
    this.gridElement.setAttribute('aria-label', 'Game board')
    
    cardsData.forEach((cardData, index) => {
      const card = new ClassicCard(cardData, index, this.onCardClick)
      this.cards.push(card)
      this.gridElement.appendChild(card.render())
    })
    
    this.container.appendChild(this.gridElement)
    return this.container
  }

  getDifficultyClass(count) {
    if (count <= 16) return 'cols-4'
    if (count <= 36) return 'cols-6'
    return 'cols-8'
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