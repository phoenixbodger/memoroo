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

  render(cardsData) {
    this.cards.forEach(card => card.destroy())
    this.cards = []
    
    this.container = document.createElement('div')
    this.container.className = 'where-board'
    
    const total = cardsData.length
    let difficultyClass = 'cols-4'
    if (total > 16) difficultyClass = 'cols-6'
    if (total > 36) difficultyClass = 'cols-8'
    
    this.gridElement = document.createElement('div')
    this.gridElement.className = `game-grid ${difficultyClass}`
    this.gridElement.setAttribute('role', 'grid')
    this.gridElement.setAttribute('aria-label', 'Game board')
    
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