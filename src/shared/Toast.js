/**
 * Toast notification system
 */
class ToastManager {
  constructor() {
    this.container = null
    this.toasts = []
  }

  init() {
    if (this.container) return
    this.container = document.createElement('div')
    this.container.className = 'toast-container'
    this.container.setAttribute('aria-live', 'polite')
    this.container.setAttribute('aria-atomic', 'true')
    document.body.appendChild(this.container)
  }

  show(message, options = {}) {
    this.init()
    const {
      type = 'info', // info, success, error, warning
      duration = 3000,
      action = null // { label, handler }
    } = options

    const toast = document.createElement('div')
    toast.className = `toast toast-${type}`
    toast.setAttribute('role', 'alert')
    toast.innerHTML = `
      <div class="toast-content">
        <span class="toast-icon" aria-hidden="true">${this.getIcon(type)}</span>
        <span class="toast-message">${message}</span>
      </div>
      ${action ? `<button class="toast-action">${action.label}</button>` : ''}
      <button class="toast-close" aria-label="Dismiss">&times;</button>
    `

    const close = () => this.dismiss(toast)
    toast.querySelector('.toast-close').addEventListener('click', close)
    if (action) {
      toast.querySelector('.toast-action').addEventListener('click', () => {
        action.handler()
        close()
      })
    }

    this.container.appendChild(toast)
    this.toasts.push(toast)

    // Animate in
    requestAnimationFrame(() => toast.classList.add('show'))

    // Auto dismiss
    if (duration > 0) {
      setTimeout(() => close(), duration)
    }

    return toast
  }

  dismiss(toast) {
    if (!toast.classList.contains('show')) return
    toast.classList.remove('show')
    toast.addEventListener('transitionend', () => {
      toast.remove()
      this.toasts = this.toasts.filter(t => t !== toast)
    }, { once: true })
  }

  dismissAll() {
    this.toasts.forEach(t => this.dismiss(t))
  }

  getIcon(type) {
    const icons = {
      info: 'ℹ️',
      success: '✅',
      error: '❌',
      warning: '⚠️'
    }
    return icons[type] || icons.info
  }

  // Convenience methods
  info(msg, opts) { return this.show(msg, { ...opts, type: 'info' }) }
  success(msg, opts) { return this.show(msg, { ...opts, type: 'success' }) }
  error(msg, opts) { return this.show(msg, { ...opts, type: 'error' }) }
  warning(msg, opts) { return this.show(msg, { ...opts, type: 'warning' }) }
}

export const toast = new ToastManager()