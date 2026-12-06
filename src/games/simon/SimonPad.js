/**
 * Simon Pad Component
 */

export class SimonPad {
  constructor(padData, onClick) {
    this.data = padData
    this.onClick = onClick
    this.element = null
    this.isLit = false
    this.disabled = false
  }

  render() {
    this.element = document.createElement('button')
    this.element.className = 'simon-pad'
    this.element.type = 'button'
    this.element.dataset.pad = this.data.id
    this.element.setAttribute('aria-label', `${this.data.name} pad`)
    this.element.setAttribute('role', 'button')
    this.element.tabIndex = 0
    this.element.style.background = this.data.bg
    this.element.style.borderColor = this.data.border
    
    this.element.addEventListener('click', () => {
      if (!this.disabled) this.onClick(this.data.id)
    })
    
    this.element.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !this.disabled) {
        e.preventDefault()
        this.onClick(this.data.id)
      }
    })
    
    return this.element
  }

  lightUp(duration = 500) {
    if (this.disabled) return Promise.resolve()
    
    this.isLit = true
    this.element.classList.add('lit')
    
    return new Promise(resolve => {
      setTimeout(() => {
        this.isLit = false
        this.element.classList.remove('lit')
        resolve()
      }, duration)
    })
  }

  setDisabled(disabled) {
    this.disabled = disabled
    this.element.disabled = disabled
    this.element.classList.toggle('disabled', disabled)
  }

  destroy() {
    this.element?.remove()
    this.element = null
  }
}