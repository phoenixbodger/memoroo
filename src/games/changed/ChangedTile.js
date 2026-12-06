/**
 * What Changed? Tile Component
 */

export class ChangedTile {
  constructor(tileData, index, onClick) {
    this.data = tileData
    this.index = index
    this.onClick = onClick
    this.element = null
    this.isChanged = false
    this.isSelected = false
    this.disabled = false
  }

  render() {
    this.element = document.createElement('button')
    this.element.className = 'changed-tile'
    this.element.type = 'button'
    this.element.dataset.index = this.index
    this.element.setAttribute('aria-label', this.getAriaLabel())
    this.element.tabIndex = 0
    this.element.style.position = 'relative'
    
    this.element.innerHTML = `
      <span class="tile-content">${this.data.value}</span>
      <div class="curtain"></div>
    `
    
    this.element.addEventListener('click', () => {
      if (!this.disabled) this.onClick(this.index)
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
    if (this.isSelected) return `Tile ${this.index + 1}, selected`
    if (this.isChanged) return `Tile ${this.index + 1}, changed`
    return `Tile ${this.index + 1}, ${this.data.value}`
  }

  setChanged(changed) {
    this.isChanged = changed
    this.element.classList.toggle('changed', changed)
    this.element.setAttribute('aria-label', this.getAriaLabel())
  }

  setSelected(selected) {
    this.isSelected = selected
    this.element.classList.toggle('selected', selected)
    this.element.setAttribute('aria-label', this.getAriaLabel())
  }

  setDisabled(disabled) {
    this.disabled = disabled
    this.element.disabled = disabled
  }

  openCurtain() {
    const curtain = this.element.querySelector('.curtain')
    if (curtain) curtain.classList.add('open')
  }

  closeCurtain() {
    const curtain = this.element.querySelector('.curtain')
    if (curtain) curtain.classList.remove('open')
  }

  showCorrect() {
    this.element.classList.add('correct')
    setTimeout(() => this.element.classList.remove('correct'), 1000)
  }

  showIncorrect() {
    this.element.classList.add('incorrect')
    setTimeout(() => this.element.classList.remove('incorrect'), 1000)
  }

  updateContent(value) {
    this.data.value = value
    const content = this.element.querySelector('.tile-content')
    if (content) content.textContent = value
  }

  destroy() {
    this.element?.remove()
    this.element = null
  }
}