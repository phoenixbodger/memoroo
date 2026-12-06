/**
 * Classic Card Component
 */
import { CARD_BACK } from './constants.js'

export class ClassicCard {
  constructor(cardData, index, onClick) {
    this.data = cardData
    this.index = index
    this.onClick = onClick
    this.element = null
    this.isFlipped = false
    this.isMatched = false
    this.isDisabled = false
  }

  render() {
    this.element = document.createElement('button')
    this.element.className = 'game-tile classic-card'
    this.element.type = 'button'
    this.element.dataset.index = this.index
    this.element.setAttribute('aria-label', this.getAriaLabel())
    this.element.setAttribute('role', 'button')
    this.element.tabIndex = 0
    
    this.element.innerHTML = `
      <div class="tile-inner${this.isFlipped ? ' flipped' : ''}${this.isMatched ? ' matched' : ''}">
        <div class="tile-face tile-back" aria-hidden="true">${CARD_BACK}</div>
        <div class="tile-face tile-front" aria-hidden="true">${this.data.value}</div>
      </div>
    `
    
    this.element.addEventListener('click', (e) => {
      if (!this.isDisabled && !this.isFlipped && !this.isMatched) {
        this.onClick(this.index, e)
      }
    })
    
    this.element.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !this.isDisabled && !this.isFlipped && !this.isMatched) {
        e.preventDefault()
        this.onClick(this.index, e)
      }
    })
    
    return this.element
  }

  getAriaLabel() {
    if (this.isMatched) return `Card ${this.index + 1}, matched`
    if (this.isFlipped) return `Card ${this.index + 1}, showing ${this.data.value}`
    return `Card ${this.index + 1}, face down`
  }

  flip() {
    this.isFlipped = true
    this.updateElement()
  }

  unflip() {
    this.isFlipped = false
    this.updateElement()
  }

  setMatched() {
    this.isMatched = true
    this.isFlipped = true
    this.isDisabled = true
    this.updateElement()
  }

  setDisabled(disabled) {
    this.isDisabled = disabled
    if (this.element) {
      this.element.disabled = disabled
    }
  }

  showError() {
    const inner = this.element?.querySelector('.tile-inner')
    if (inner) {
      inner.classList.add('error')
      setTimeout(() => inner.classList.remove('error'), 400)
    }
  }

  updateElement() {
    if (!this.element) return
    
    const inner = this.element.querySelector('.tile-inner')
    if (inner) {
      inner.classList.toggle('flipped', this.isFlipped)
      inner.classList.toggle('matched', this.isMatched)
    }
    
    this.element.setAttribute('aria-label', this.getAriaLabel())
    this.element.disabled = this.isDisabled
  }

  destroy() {
    this.element?.remove()
    this.element = null
  }
}