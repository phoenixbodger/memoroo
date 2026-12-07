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

  setDisabled(disabled, dim = true) {
    // `this.disabled` is the source of truth that blocks clicks/keydown. The
    // native `disabled` attribute is only applied when dimming, because
    // browsers ignore custom `cursor` styles on natively disabled buttons.
    this.disabled = disabled
    this.element.disabled = disabled && dim
    // The `.disabled` class dims the pad (opacity 0.5). When `dim` is false we
    // still block input but keep full brightness, so the lit sequence stays
    // clearly visible while the computer shows it. The `.waiting` class shows a
    // "wait" cursor in that case so the player knows input is paused.
    this.element.classList.toggle('disabled', disabled && dim)
    this.element.classList.toggle('waiting', disabled && !dim)
  }

  destroy() {
    this.element?.remove()
    this.element = null
  }
}