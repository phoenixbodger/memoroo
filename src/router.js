/**
 * Simple hash-based router for SPA navigation
 */
export class Router {
  constructor() {
    this.routes = new Map()
    this.currentRoute = null
    this.currentView = null
    this.beforeEach = null
    this.afterEach = null
  }

  add(path, handler) {
    this.routes.set(path, handler)
    return this
  }

  setBeforeEach(fn) {
    this.beforeEach = fn
    return this
  }

  setAfterEach(fn) {
    this.afterEach = fn
    return this
  }

  start() {
    window.addEventListener('hashchange', () => this.navigate())
    if (document.readyState === 'complete') {
      this.navigate()
    } else {
      window.addEventListener('load', () => this.navigate())
    }
    return this
  }

  navigate(path = null) {
    const hash = path || window.location.hash.slice(1) || ''
    const [routePath, ...params] = hash.split('?')
    const handler = this.routes.get(routePath) || this.routes.get('*') || this.routes.get('')

    if (this.beforeEach) {
      const canProceed = this.beforeEach(routePath, this.currentRoute)
      if (canProceed === false) return
    }

    // Destroy current view
    if (this.currentView && typeof this.currentView.destroy === 'function') {
      this.currentView.destroy()
    }

    // Create new view
    if (handler) {
      this.currentView = handler(params.join('?'))
      this.currentRoute = routePath
    }

    if (this.afterEach) {
      this.afterEach(routePath, this.currentRoute)
    }
  }

  go(path) {
    window.location.hash = path
  }

  getCurrentRoute() {
    return this.currentRoute
  }

  getCurrentView() {
    return this.currentView
  }
}

// Global router instance
export const router = new Router()