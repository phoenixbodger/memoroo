/**
 * Where Is It? Card Component
 */

export class WhereCard {
  constructor(cardData, index, onClick) {
    this.data = cardData
    this.index = index
    this.onClick = onClick
    this.element = null
    this.isRevealed = false
    this.isTarget = false
    this.isSelected = false
    this.disabled = false
  }

  render() {
    this.element = document.createElement('button')
    this.element.className = 'game-tile where-card'
    this.element.type = 'button'
    this.element.dataset.index = this.index
    this.element.setAttribute('aria-label', this.getAriaLabel())
    this.element.tabIndex = 0
    
    this.updateContent()
    
    // Any face-down card can be picked during the query phase; the game itself
    // checks whether the clicked index is the target (see WhereGame). Gating on
    // a per-card "isTarget" flag here would make every click a no-op.
    this.element.addEventListener('click', () => {
      if (!this.disabled) {
        this.onClick(this.index)
      }
    })
    
    this.element.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !this.disabled) {
        e.preventDefault()
        this.onClick(this.index)
      }
    })
    
    return this.element
  }

  getAriaLabel() {
    if (this.isRevealed) return `Card ${this.index + 1}, showing ${this.data.value}`
    if (this.isTarget) return `Card ${this.index + 1}, target card`
    if (this.isSelected) return `Card ${this.index + 1}, selected`
    return `Card ${this.index + 1}, face down`
  }

  updateContent() {
    if (!this.element) return
    
    if (this.isRevealed || this.isTarget) {
      this.element.innerHTML = this.data.value
    } else {
      this.element.innerHTML = '❓'
    }
    
    this.element.classList.toggle('target', this.isTarget)
    this.element.classList.toggle('selected', this.isSelected)
    this.element.classList.toggle('revealed', this.isRevealed)
    this.element.setAttribute('aria-label', this.getAriaLabel())
  }

  reveal() {
    this.isRevealed = true
    this.updateContent()
  }

  hide() {
    this.isRevealed = false
    this.updateContent()
  }

  setTarget(isTarget) {
    this.isTarget = isTarget
    this.updateContent()
  }

  setSelected(selected) {
    this.isSelected = selected
    this.updateContent()
  }

  setDisabled(disabled) {
    this.disabled = disabled
    this.element.disabled = disabled
  }

  showCorrect() {
    this.element.classList.add('correct')
    setTimeout(() => this.element.classList.remove('correct'), 1000)
  }

  showIncorrect() {
    this.element.classList.add('incorrect')
    setTimeout(() => this.element.classList.remove('incorrect'), 1000)
  }

  destroy() {
    this.element?.remove()
    this.element = null
  }
}