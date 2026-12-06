/**
 * Reusable stat display card
 */
export class StatCard {
  constructor(options = {}) {
    this.value = options.value || '—'
    this.label = options.label || ''
    this.icon = options.icon || null
    this.trend = options.trend || null // 'up', 'down', 'neutral'
    this.className = options.className || ''
    this.element = null
  }

  render() {
    this.element = document.createElement('div')
    this.element.className = `stat-card ${this.className}`.trim()
    this.element.innerHTML = `
      ${this.icon ? `<span class="stat-icon" aria-hidden="true">${this.icon}</span>` : ''}
      <div class="stat-content">
        <span class="stat-value">${this.value}</span>
        <span class="stat-label">${this.label}</span>
      </div>
      ${this.trend ? `<span class="stat-trend trend-${this.trend}" aria-label="${this.trend}">${this.trend === 'up' ? '↑' : this.trend === 'down' ? '↓' : '→'}</span>` : ''}
    `
    return this.element
  }

  updateValue(value) {
    this.value = value
    if (this.element) {
      this.element.querySelector('.stat-value').textContent = value
    }
  }

  updateLabel(label) {
    this.label = label
    if (this.element) {
      this.element.querySelector('.stat-label').textContent = label
    }
  }

  destroy() {
    this.element?.remove()
    this.element = null
  }
}