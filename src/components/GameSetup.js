/**
 * Shared game setup screen.
 *
 * Shown when a game is selected (route `#<gameId>`) before the game itself
 * (route `#<gameId>?play`). Lets the player pick a difficulty level, a timer
 * and a number of rounds, then start. The timer defaults to the shared options
 * (none / 1 minute / 5 minutes / custom) but a game may override them via its
 * config — e.g. "Where Is It?" uses it as a seconds-based "deck preview time".
 */
import { DifficultySelect } from './DifficultySelect.js'
import {
  GAME_SETUP,
  TIMER_OPTIONS,
  ROUNDS_OPTIONS,
  MIN_ROUNDS,
  MAX_ROUNDS,
  getRoundCount,
  normalizeSetup
} from '../games/setupConfig.js'

export class GameSetup {
  constructor(options = {}) {
    this.gameId = options.gameId
    this.config = options.config || GAME_SETUP[this.gameId]
    this.supportsTimer = this.config.supportsTimer !== false
    this.onStart = options.onStart || (() => {})
    this.onHome = options.onHome || (() => {})

    // The timer can be global (minutes) or game-specific (e.g. seconds for the
    // "Where Is It?" deck-preview time). `timerUnit` controls the custom input.
    this.timerOptions = this.config.timerOptions || TIMER_OPTIONS
    this.timerUnit = this.config.timerUnit || 'minutes'
    this.timerLabel = this.config.timerLabel || 'Timer'
    this.timerUnitLabel = this.timerUnit === 'seconds' ? 'Seconds' : 'Minutes'
    this.timerCustomMax = this.timerUnit === 'seconds' ? 60 : 120

    // Games (e.g. "What Changed?") can offer an extra "Number of changes"
    // selector, configured via the game's `changes` metadata.
    this.supportsChanges = this.config.supportsChanges === true
    this.changesOptions = (this.config.changes && this.config.changes.options) || []
    this.changesMin = (this.config.changes && this.config.changes.min) || 1
    this.changesMax = (this.config.changes && this.config.changes.max) || 10

    const initial = normalizeSetup(this.gameId, options.initial || {})
    this.difficulty = initial.difficulty
    this.customRows = initial.customRows
    this.customCols = initial.customCols
    this.timerType = initial.timer.type
    this.timerMinutes = initial.timer.minutes || 5
    this.timerSeconds = initial.timer.seconds || 3
    this.roundsType = initial.rounds.type
    this.roundsCount = getRoundCount(initial.rounds)
    this.changesType = initial.changes
      ? initial.changes.type
      : ((this.config.changes && this.config.changes.default) || '1')
    this.changesCount = initial.changes ? (initial.changes.count || 1) : 1

    this.difficultySelect = new DifficultySelect({
      difficulty: this.difficulty,
      difficulties: this.config.difficulties,
      onChange: (d) => this.setDifficulty(d)
    })

    this.element = null
  }

  render() {
    this.element = document.createElement('div')
    this.element.className = 'game-view game-setup'
    this.element.innerHTML = `
      <header class="game-setup-header">
        <div class="game-setup-icon" style="background: ${this.config.color}">${this.config.icon}</div>
        <div class="game-setup-heading">
          <h1 class="game-title">${this.config.name}</h1>
          <p class="game-setup-desc">${this.config.description}</p>
        </div>
      </header>

      <section class="setup-section">
        <div class="difficulty-select-container"></div>
        ${this.config.supportsCustomSize ? this.getCustomSizeHTML() : ''}
      </section>

      ${this.supportsTimer ? this.getTimerHTML() : ''}

      ${this.getChangesHTML()}

      ${this.getRoundsHTML()}

      <p class="setup-hint" id="setup-hint" role="status" aria-live="polite"></p>

      <div class="setup-actions">
        <button class="btn btn-primary setup-start" id="setup-start">Start Game</button>
        <button class="btn btn-secondary setup-home" id="setup-home" aria-label="Back to home">Home</button>
      </div>
    `

    this.elements = {
      difficultyContainer: this.element.querySelector('.difficulty-select-container'),
      customPanel: this.element.querySelector('.custom-size-panel'),
      customRows: this.element.querySelector('#custom-rows'),
      customCols: this.element.querySelector('#custom-cols'),
      customTimerPanel: this.element.querySelector('.custom-timer-panel'),
      customTimerMinutes: this.element.querySelector('#custom-timer-minutes'),
      customChangesPanel: this.element.querySelector('.custom-changes-panel'),
      customChanges: this.element.querySelector('#custom-changes'),
      customRoundsPanel: this.element.querySelector('.custom-rounds-panel'),
      customRounds: this.element.querySelector('#custom-rounds'),
      hint: this.element.querySelector('#setup-hint'),
      startBtn: this.element.querySelector('#setup-start'),
      homeBtn: this.element.querySelector('#setup-home')
    }

    this.elements.difficultyContainer.appendChild(this.difficultySelect.render())
    this.updateCustomSizePanel()
    this.updateTimerPanel()
    this.updateChangesPanel()
    this.updateRoundsPanel()
    this.bindEvents()
    return this.element
  }

  getCustomSizeHTML() {
    const cs = this.config.customSize
    return `
      <div class="custom-size-panel" hidden>
        <div class="custom-size-field">
          <label class="custom-size-label" for="custom-rows">Rows</label>
          <input class="form-input custom-size-input" type="number" id="custom-rows" name="custom-rows" min="${cs.min}" max="${cs.max}" step="1" inputmode="numeric" value="${this.customRows}">
        </div>
        <div class="custom-size-field">
          <label class="custom-size-label" for="custom-cols">Columns</label>
          <input class="form-input custom-size-input" type="number" id="custom-cols" name="custom-cols" min="${cs.min}" max="${cs.max}" step="1" inputmode="numeric" value="${this.customCols}">
        </div>
      </div>
    `
  }

  getTimerHTML() {
    const customValue = this.timerUnit === 'seconds' ? this.timerSeconds : this.timerMinutes
    return `
      <section class="setup-section">
        <label class="difficulty-label">${this.timerLabel}</label>
        <div class="difficulty-options" role="radiogroup" aria-label="Select ${this.timerLabel}">
          ${this.timerOptions.map(t => `
            <label class="difficulty-option${t.id === this.timerType ? ' selected' : ''}" data-timer="${t.id}">
              <input type="radio" name="timer" value="${t.id}" ${t.id === this.timerType ? 'checked' : ''} aria-label="${t.label}: ${t.description}">
              <div class="option-content">
                <span class="option-icon">${t.icon}</span>
                <div class="option-text">
                  <span class="option-label">${t.label}</span>
                  <span class="option-desc">${t.description}</span>
                </div>
              </div>
            </label>
          `).join('')}
        </div>
        <div class="custom-timer-panel" hidden>
          <label class="custom-size-label" for="custom-timer-minutes">${this.timerUnitLabel}</label>
          <input class="form-input custom-size-input" type="number" id="custom-timer-minutes" name="custom-timer-minutes" min="1" max="${this.timerCustomMax}" step="1" inputmode="numeric" value="${customValue}">
        </div>
      </section>
    `
  }

  getChangesHTML() {
    if (!this.supportsChanges) return ''
    return `
      <section class="setup-section">
        <label class="difficulty-label">Number of changes</label>
        <div class="difficulty-options" role="radiogroup" aria-label="Select number of changes">
          ${this.changesOptions.map(c => `
            <label class="difficulty-option${c.id === this.changesType ? ' selected' : ''}" data-changes="${c.id}">
              <input type="radio" name="changes" value="${c.id}" ${c.id === this.changesType ? 'checked' : ''} aria-label="${c.label}: ${c.description}">
              <div class="option-content">
                <span class="option-icon">${c.icon}</span>
                <div class="option-text">
                  <span class="option-label">${c.label}</span>
                  <span class="option-desc">${c.description}</span>
                </div>
              </div>
            </label>
          `).join('')}
        </div>
        <div class="custom-changes-panel" hidden>
          <label class="custom-size-label" for="custom-changes">Changes (${this.changesMin}–${this.changesMax})</label>
          <input class="form-input custom-size-input" type="number" id="custom-changes" name="custom-changes" min="${this.changesMin}" max="${this.changesMax}" step="1" inputmode="numeric" value="${this.changesCount}">
        </div>
      </section>
    `
  }

  getRoundsHTML() {
    return `
      <section class="setup-section">
        <label class="difficulty-label">Rounds</label>
        <div class="difficulty-options" role="radiogroup" aria-label="Select number of rounds">
          ${ROUNDS_OPTIONS.map(r => `
            <label class="difficulty-option${r.id === this.roundsType ? ' selected' : ''}" data-rounds="${r.id}">
              <input type="radio" name="rounds" value="${r.id}" ${r.id === this.roundsType ? 'checked' : ''} aria-label="${r.label}: ${r.description}">
              <div class="option-content">
                <span class="option-icon">${r.icon}</span>
                <div class="option-text">
                  <span class="option-label">${r.label}</span>
                  <span class="option-desc">${r.description}</span>
                </div>
              </div>
            </label>
          `).join('')}
        </div>
        <div class="custom-rounds-panel" hidden>
          <label class="custom-size-label" for="custom-rounds">Rounds (${MIN_ROUNDS}–${MAX_ROUNDS})</label>
          <input class="form-input custom-size-input" type="number" id="custom-rounds" name="custom-rounds" min="${MIN_ROUNDS}" max="${MAX_ROUNDS}" step="1" inputmode="numeric" value="${this.roundsCount}">
        </div>
      </section>
    `
  }

  bindEvents() {
    this.elements.startBtn.addEventListener('click', () => this.start())
    this.elements.homeBtn.addEventListener('click', () => this.onHome())

    // Timer radio options (clicking the label should also select it)
    this.element.querySelectorAll('.difficulty-option[data-timer] input').forEach(input => {
      input.addEventListener('change', (e) => this.setTimer(e.target.value))
    })
    this.element.querySelectorAll('.difficulty-option[data-timer]').forEach(option => {
      option.addEventListener('click', (e) => {
        if (e.target.tagName !== 'INPUT') {
          const input = option.querySelector('input')
          if (input) input.dispatchEvent(new Event('change', { bubbles: true }))
        }
      })
    })

    // Rounds radio options (clicking the label should also select it)
    this.element.querySelectorAll('.difficulty-option[data-rounds] input').forEach(input => {
      input.addEventListener('change', (e) => this.setRounds(e.target.value))
    })
    this.element.querySelectorAll('.difficulty-option[data-rounds]').forEach(option => {
      option.addEventListener('click', (e) => {
        if (e.target.tagName !== 'INPUT') {
          const input = option.querySelector('input')
          if (input) input.dispatchEvent(new Event('change', { bubbles: true }))
        }
      })
    })

    // Number-of-changes radio options (clicking the label should also select it)
    this.element.querySelectorAll('.difficulty-option[data-changes] input').forEach(input => {
      input.addEventListener('change', (e) => this.setChanges(e.target.value))
    })
    this.element.querySelectorAll('.difficulty-option[data-changes]').forEach(option => {
      option.addEventListener('click', (e) => {
        if (e.target.tagName !== 'INPUT') {
          const input = option.querySelector('input')
          if (input) input.dispatchEvent(new Event('change', { bubbles: true }))
        }
      })
    })

    if (this.elements.customTimerMinutes) {
      this.elements.customTimerMinutes.addEventListener('input', (e) => {
        const value = parseInt(e.target.value, 10) || 0
        if (this.timerUnit === 'seconds') this.timerSeconds = value
        else this.timerMinutes = value
      })
    }

    if (this.elements.customChanges) {
      this.elements.customChanges.addEventListener('input', (e) => {
        this.changesCount = parseInt(e.target.value, 10) || 0
      })
    }

    if (this.elements.customRounds) {
      this.elements.customRounds.addEventListener('input', (e) => {
        this.roundsCount = parseInt(e.target.value, 10) || 0
      })
    }

    if (this.elements.customPanel) {
      this.elements.customPanel.addEventListener('submit', (e) => e.preventDefault())
    }
  }

  setDifficulty(difficulty) {
    this.difficulty = difficulty
    this.updateCustomSizePanel()
  }

  setTimer(type) {
    this.timerType = type
    this.element.querySelectorAll('.difficulty-option[data-timer]').forEach(opt => {
      const isSelected = opt.dataset.timer === type
      opt.classList.toggle('selected', isSelected)
      opt.querySelector('input').checked = isSelected
    })
    this.updateTimerPanel()
  }

  setChanges(type) {
    this.changesType = type
    this.element.querySelectorAll('.difficulty-option[data-changes]').forEach(opt => {
      const isSelected = opt.dataset.changes === type
      opt.classList.toggle('selected', isSelected)
      opt.querySelector('input').checked = isSelected
    })
    this.updateChangesPanel()
  }

  setRounds(type) {
    this.roundsType = type
    this.element.querySelectorAll('.difficulty-option[data-rounds]').forEach(opt => {
      const isSelected = opt.dataset.rounds === type
      opt.classList.toggle('selected', isSelected)
      opt.querySelector('input').checked = isSelected
    })
    this.updateRoundsPanel()
  }

  updateCustomSizePanel() {
    if (!this.elements.customPanel) return
    const isCustom = this.difficulty === 'custom'
    this.elements.customPanel.hidden = !isCustom
    if (isCustom) {
      this.elements.customRows.value = this.customRows
      this.elements.customCols.value = this.customCols
    }
  }

  updateTimerPanel() {
    if (!this.supportsTimer || !this.elements.customTimerPanel) return
    const isCustom = this.timerType === 'custom'
    this.elements.customTimerPanel.hidden = !isCustom
    if (isCustom && this.elements.customTimerMinutes) {
      this.elements.customTimerMinutes.value = this.timerUnit === 'seconds'
        ? (this.timerSeconds || 3)
        : (this.timerMinutes || 5)
    }
  }

  updateChangesPanel() {
    if (!this.supportsChanges || !this.elements.customChangesPanel) return
    const isCustom = this.changesType === 'custom'
    this.elements.customChangesPanel.hidden = !isCustom
    if (isCustom && this.elements.customChanges) {
      this.elements.customChanges.value = this.changesCount || this.changesMin
    }
  }

  updateRoundsPanel() {
    if (!this.elements.customRoundsPanel) return
    const isCustom = this.roundsType === 'custom'
    this.elements.customRoundsPanel.hidden = !isCustom
    if (isCustom && this.elements.customRounds) {
      this.elements.customRounds.value = this.roundsCount || MIN_ROUNDS
    }
  }

  // Validate custom board size; returns { rows, cols } or null (with a hint shown).
  readCustomSize() {
    const cs = this.config.customSize
    const rows = parseInt(this.elements.customRows.value, 10)
    const cols = parseInt(this.elements.customCols.value, 10)

    if (!Number.isInteger(rows) || !Number.isInteger(cols)) {
      this.showHint('Enter whole numbers for rows and columns.')
      return null
    }
    if (rows < cs.min || rows > cs.max || cols < cs.min || cols > cs.max) {
      this.showHint(`Rows and columns must be between ${cs.min} and ${cs.max}.`)
      return null
    }
    const total = rows * cols
    // Pair-matching games need an even number of cards; others (e.g. Where Is It?) don't.
    if (cs.requireEvenTotal !== false && total % 2 !== 0) {
      this.showHint(`Rows × columns must be even (you entered ${rows}×${cols} = ${total}). Try e.g. ${rows}×${cols + 1}.`)
      return null
    }
    if (cs.maxPairs && total / 2 > cs.maxPairs) {
      this.showHint(`Too many cards — max ${cs.maxPairs * 2} (${cs.maxPairs} pairs).`)
      return null
    }
    return { rows, cols }
  }

  // Returns { seconds } or { minutes } depending on the game's timer unit.
  readCustomTimer() {
    const value = parseInt(this.elements.customTimerMinutes.value, 10)
    if (this.timerUnit === 'seconds') {
      if (!Number.isInteger(value) || value < 1 || value > this.timerCustomMax) {
        this.showHint(`Enter a preview time between 1 and ${this.timerCustomMax} seconds.`)
        return null
      }
      return { seconds: value }
    }
    if (!Number.isInteger(value) || value < 1) {
      this.showHint('Enter a timer of at least 1 minute.')
      return null
    }
    return { minutes: value }
  }

  showHint(message) {
    if (this.elements.hint) this.elements.hint.textContent = message
  }

  // Returns the number of changes, or null (with a hint shown) if invalid.
  readCustomChanges() {
    const value = parseInt(this.elements.customChanges.value, 10)
    if (!Number.isInteger(value) || value < this.changesMin || value > this.changesMax) {
      this.showHint(`Enter a number of changes between ${this.changesMin} and ${this.changesMax}.`)
      return null
    }
    return value
  }

  // Returns the number of rounds, or null (with a hint shown) if invalid.
  readCustomRounds() {
    const value = parseInt(this.elements.customRounds.value, 10)
    if (!Number.isInteger(value) || value < MIN_ROUNDS || value > MAX_ROUNDS) {
      this.showHint(`Enter a number of rounds between ${MIN_ROUNDS} and ${MAX_ROUNDS}.`)
      return null
    }
    return value
  }

  start() {
    this.showHint('')
    const settings = {
      difficulty: this.difficulty,
      timer: { type: this.timerType, minutes: 0, seconds: 0 },
      rounds: { type: this.roundsType, count: 1 }
    }

    if (this.config.supportsCustomSize && this.difficulty === 'custom') {
      const size = this.readCustomSize()
      if (!size) return
      settings.customRows = size.rows
      settings.customCols = size.cols
    }

    if (this.timerType === 'custom') {
      const custom = this.readCustomTimer()
      if (!custom) return
      if (custom.seconds !== undefined) settings.timer.seconds = custom.seconds
      else settings.timer.minutes = custom.minutes
    }

    if (this.supportsChanges) {
      settings.changes = { type: this.changesType, count: 1 }
      if (this.changesType === 'custom') {
        const count = this.readCustomChanges()
        if (!count) return
        settings.changes.count = count
      } else {
        settings.changes.count = parseInt(this.changesType, 10) || 1
      }
    }

    if (this.roundsType === 'custom') {
      const count = this.readCustomRounds()
      if (!count) return
      settings.rounds.count = count
    } else {
      settings.rounds.count = parseInt(this.roundsType, 10) || 1
    }

    this.onStart(settings)
  }

  destroy() {
    this.difficultySelect.destroy()
    this.element?.remove()
    this.element = null
  }
}

