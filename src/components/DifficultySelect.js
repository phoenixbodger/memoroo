/**
 * Reusable difficulty selector component
 */
export class DifficultySelect {
  constructor(options = {}) {
    this.currentDifficulty = options.difficulty || 'easy'
    this.onChange = options.onChange || (() => {})
    this.difficulties = options.difficulties || [
      { id: 'easy', label: 'Easy', description: '4×4 grid', icon: '🟢' },
      { id: 'medium', label: 'Medium', description: '6×6 grid', icon: '🟡' },
      { id: 'hard', label: 'Hard', description: '8×8 grid', icon: '🔴' }
    ]
    this.element = null
  }

  render() {
    this.element = document.createElement('div')
    this.element.className = 'difficulty-select'
    this.element.innerHTML = `
      <label class="difficulty-label" for="difficulty-select">Difficulty</label>
      <div class="difficulty-options" role="radiogroup" aria-label="Select difficulty">
        ${this.difficulties.map(d => `
          <label class="difficulty-option${d.id === this.currentDifficulty ? ' selected' : ''}" data-difficulty="${d.id}">
            <input type="radio" name="difficulty" value="${d.id}" ${d.id === this.currentDifficulty ? 'checked' : ''} aria-label="${d.label}: ${d.description}">
            <div class="option-content">
              <span class="option-icon">${d.icon}</span>
              <div class="option-text">
                <span class="option-label">${d.label}</span>
                <span class="option-desc">${d.description}</span>
              </div>
            </div>
          </label>
        `).join('')}
      </div>
    `
    this.bindEvents()
    return this.element
  }

  bindEvents() {
    this.element.querySelectorAll('input[type="radio"]').forEach(input => {
      input.addEventListener('change', (e) => {
        const difficulty = e.target.value
        this.setDifficulty(difficulty)
        this.onChange(difficulty)
      })
    })

    // Also allow clicking the label
    this.element.querySelectorAll('.difficulty-option').forEach(option => {
      option.addEventListener('click', (e) => {
        if (e.target.tagName !== 'INPUT') {
          const input = option.querySelector('input')
          if (input) {
            input.checked = true
            input.dispatchEvent(new Event('change'))
          }
        }
      })
    })
  }

  setDifficulty(difficulty) {
    this.currentDifficulty = difficulty
    this.element.querySelectorAll('.difficulty-option').forEach(opt => {
      const isSelected = opt.dataset.difficulty === difficulty
      opt.classList.toggle('selected', isSelected)
      opt.querySelector('input').checked = isSelected
    })
  }

  getDifficulty() {
    return this.currentDifficulty
  }

  destroy() {
    this.element?.remove()
    this.element = null
  }
}