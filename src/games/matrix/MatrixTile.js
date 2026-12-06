/**
 * Memory Matrix Tile Component
 */

export class MatrixTile {
  constructor(index, onClick) {
    this.index = index
    this.onClick = onClick
    this.element = null
    this.state = 'default' // default, lit, selected, correct, incorrect
    this.disabled = false
  }

  render() {
    this.element = document.createElement('button')
    this.element.className = 'matrix-tile'
    this.element.type = 'button'
    this.element.dataset.index = this.index
    this.element.setAttribute('aria-label', `Tile ${this.index + 1}`)
    this.element.tabIndex = 0
    
    this.element.addEventListener('click', () => {
      if (!this.disabled && this.state !== 'lit') {
        this.onClick(this.index)
      }
    })
    
    this.element.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !this.disabled && this.state !== 'lit') {
        e.preventDefault()
        this.onClick(this.index)
      }
    })
    
    return this.element
  }

  setState(state) {
    this.state = state
    this.updateClass()
  }

  updateClass() {
    if (!this.element) return
    this.element.className = 'matrix-tile'
    if (this.state !== 'default') {
      this.element.classList.add(this.state)
    }
  }

  setDisabled(disabled) {
    this.disabled = disabled
    this.element.disabled = disabled
  }

  destroy() {
    this.element?.remove()
    this.element = null
  }
}