/**
 * Reusable accessible modal component
 */
export class Modal {
  constructor(options = {}) {
    this.title = options.title || ''
    this.content = options.content || ''
    this.actions = options.actions || [] // [{ label, className, handler, closeOnClick }]
    this.onClose = options.onClose || (() => {})
    this.closeOnOverlay = options.closeOnOverlay !== false
    this.closeOnEscape = options.closeOnEscape !== false
    this.element = null
    this.previousFocus = null
    this.focusableElements = []
  }

  render() {
    this.element = document.createElement('div')
    this.element.className = 'modal-overlay'
    this.element.setAttribute('role', 'dialog')
    this.element.setAttribute('aria-modal', 'true')
    this.element.setAttribute('aria-labelledby', 'modal-title')
    this.element.innerHTML = `
      <div class="modal-container">
        <header class="modal-header">
          <h2 id="modal-title" class="modal-title">${this.title}</h2>
          <button class="modal-close" aria-label="Close modal">&times;</button>
        </header>
        <div class="modal-body">${this.content}</div>
        ${this.actions.length > 0 ? `
          <footer class="modal-footer">
            ${this.actions.map((a, i) => `
              <button class="modal-action ${a.className || ''}" data-action="${i}">${a.label}</button>
            `).join('')}
          </footer>
        ` : ''}
      </div>
    `
    this.bindEvents()
    return this.element
  }

  bindEvents() {
    const container = this.element.querySelector('.modal-container')
    const closeBtn = this.element.querySelector('.modal-close')

    // Close button
    closeBtn?.addEventListener('click', () => this.close())

    // Action buttons
    this.element.querySelectorAll('.modal-action').forEach((btn, i) => {
      btn.addEventListener('click', () => {
        const action = this.actions[i]
        if (action.handler) action.handler()
        if (action.closeOnClick !== false) this.close()
      })
    })

    // Overlay click
    if (this.closeOnOverlay) {
      this.element.addEventListener('click', (e) => {
        if (e.target === this.element) this.close()
      })
    }

    // Escape key
    if (this.closeOnEscape) {
      this.escapeHandler = (e) => {
        if (e.key === 'Escape') this.close()
      }
      document.addEventListener('keydown', this.escapeHandler)
    }

    // Focus trap
    this.element.addEventListener('keydown', (e) => this.trapFocus(e))
  }

  trapFocus(e) {
    if (e.key !== 'Tab') return
    this.updateFocusableElements()
    if (this.focusableElements.length === 0) return

    const first = this.focusableElements[0]
    const last = this.focusableElements[this.focusableElements.length - 1]

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  updateFocusableElements() {
    this.focusableElements = Array.from(this.element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )).filter(el => !el.disabled && el.offsetParent !== null)
  }

  open() {
    if (!this.element) this.render()
    this.previousFocus = document.activeElement
    document.body.appendChild(this.element)
    document.body.style.overflow = 'hidden'
    // Focus first focusable element
    requestAnimationFrame(() => {
      this.updateFocusableElements()
      const firstAction = this.element.querySelector('.modal-action')
      ;(firstAction || this.element.querySelector('.modal-close') || this.element).focus()
    })
  }

  close() {
    if (!this.element) return
    this.element.remove()
    document.body.style.overflow = ''
    if (this.escapeHandler) {
      document.removeEventListener('keydown', this.escapeHandler)
    }
    this.onClose()
    this.previousFocus?.focus()
    this.element = null
  }

  updateContent(content) {
    const body = this.element?.querySelector('.modal-body')
    if (body) body.innerHTML = content
  }

  static alert(title, message, onClose) {
    const modal = new Modal({
      title,
      content: `<p class="modal-message">${message}</p>`,
      actions: [{ label: 'OK', className: 'primary', handler: onClose }],
      onClose
    })
    modal.open()
    return modal
  }

  static confirm(title, message, onConfirm, onCancel) {
    const modal = new Modal({
      title,
      content: `<p class="modal-message">${message}</p>`,
      actions: [
        { label: 'Cancel', handler: onCancel },
        { label: 'Confirm', className: 'primary', handler: onConfirm }
      ],
      onClose: onCancel
    })
    modal.open()
    return modal
  }
}