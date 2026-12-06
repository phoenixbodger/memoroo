/**
 * Reusable button component
 */
export class Button {
  constructor(options = {}) {
    this.label = options.label || 'Button'
    this.onClick = options.onClick || (() => {})
    this.className = options.className || ''
    this.disabled = options.disabled || false
    this.type = options.type || 'button'
    this.ariaLabel = options.ariaLabel || this.label
    this.element = null
  }

  render() {
    this.element = document.createElement('button')
    this.element.type = this.type
    this.element.className = `btn ${this.className}`.trim()
    this.element.textContent = this.label
    this.element.disabled = this.disabled
    this.element.setAttribute('aria-label', this.ariaLabel)
    
    this.element.addEventListener('click', (e) => {
      if (!this.disabled) this.onClick(e)
    })
    
    return this.element
  }

  setDisabled(disabled) {
    this.disabled = disabled
    if (this.element) this.element.disabled = disabled
  }

  setLabel(label) {
    this.label = label
    if (this.element) this.element.textContent = label
  }

  destroy() {
    this.element?.remove()
    this.element = null
  }
}