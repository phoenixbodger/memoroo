/**
 * High-resolution timer utilities
 */

export class Timer {
  constructor() {
    this.startTime = 0
    this.elapsed = 0
    this.running = false
    this.rafId = null
    this.onTick = null
  }

  start(onTick = null) {
    if (this.running) return
    this.running = true
    this.startTime = performance.now() - this.elapsed
    this.onTick = onTick
    this.tick()
  }

  tick() {
    if (!this.running) return
    this.elapsed = performance.now() - this.startTime
    if (this.onTick) this.onTick(this.elapsed)
    this.rafId = requestAnimationFrame(() => this.tick())
  }

  stop() {
    this.running = false
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
  }

  reset() {
    this.stop()
    this.elapsed = 0
    this.startTime = 0
  }

  getTime() {
    return this.running ? performance.now() - this.startTime : this.elapsed
  }

  getFormattedTime() {
    const ms = this.getTime()
    const totalSeconds = Math.floor(ms / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    const centiseconds = Math.floor((ms % 1000) / 10)
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`
  }

  isRunning() {
    return this.running
  }
}

/**
 * Countdown timer
 */
export class CountdownTimer {
  constructor(durationMs, onTick, onComplete) {
    this.duration = durationMs
    this.remaining = durationMs
    this.onTick = onTick
    this.onComplete = onComplete
    this.running = false
    this.rafId = null
    this.startTime = 0
  }

  start() {
    if (this.running) return
    this.running = true
    this.startTime = performance.now()
    this.tick()
  }

  tick() {
    if (!this.running) return
    const elapsed = performance.now() - this.startTime
    this.remaining = Math.max(0, this.duration - elapsed)

    if (this.onTick) this.onTick(this.remaining)

    if (this.remaining <= 0) {
      this.running = false
      if (this.onComplete) this.onComplete()
    } else {
      this.rafId = requestAnimationFrame(() => this.tick())
    }
  }

  stop() {
    this.running = false
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
  }

  reset() {
    this.stop()
    this.remaining = this.duration
  }

  getRemaining() {
    return this.running ? Math.max(0, this.duration - (performance.now() - this.startTime)) : this.remaining
  }

  getProgress() {
    return 1 - this.getRemaining() / this.duration
  }
}

/**
 * Resolve a game setup timer config ({ type, minutes }) into a duration in ms.
 * Returns `null` when there is no time limit.
 */
export function getTimerDurationMs(timer) {
  if (!timer || timer.type === 'none') return null
  if (timer.type === '1m') return 60 * 1000
  if (timer.type === '5m') return 5 * 60 * 1000
  if (timer.type === 'custom') return Math.max(1, Math.round(timer.minutes || 0)) * 60 * 1000
  return null
}

/**
 * Game timer that either counts up (untimed) or down (timed) and notifies
 * when the limit is reached. Used by all games for the overall game timer.
 *
 * onTick(displayMs, elapsedMs, isTimed):
 *   - untimed: displayMs === elapsedMs (count up)
 *   - timed:   displayMs === remainingMs (count down)
 */
export class GameTimeControl {
  constructor(options = {}) {
    this.limitMs = options.limitMs || null
    this.onTick = options.onTick || null
    this.onExpire = options.onExpire || null
    this.elapsed = 0
    this.running = false
    this.startTime = 0
    this.rafId = null
  }

  isTimed() {
    return !!this.limitMs
  }

  start() {
    if (this.running) return
    this.running = true
    this.startTime = performance.now() - this.elapsed
    this.tick()
  }

  tick() {
    if (!this.running) return
    this.elapsed = performance.now() - this.startTime

    if (this.limitMs) {
      const remaining = Math.max(0, this.limitMs - this.elapsed)
      if (this.onTick) this.onTick(remaining, this.elapsed, true)
      if (remaining <= 0) {
        this.running = false
        if (this.onExpire) this.onExpire()
        return
      }
    } else if (this.onTick) {
      this.onTick(this.elapsed, this.elapsed, false)
    }

    this.rafId = requestAnimationFrame(() => this.tick())
  }

  stop() {
    this.running = false
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
  }

  reset() {
    this.stop()
    this.elapsed = 0
  }

  getElapsed() {
    return this.running ? performance.now() - this.startTime : this.elapsed
  }

  getRemaining() {
    return this.limitMs ? Math.max(0, this.limitMs - this.getElapsed()) : null
  }
}

/**
 * Format milliseconds as MM:SS or MM:SS.cc
 */
export function formatTime(ms, showCentiseconds = false) {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  if (showCentiseconds) {
    const centiseconds = Math.floor((ms % 1000) / 10)
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`
  }
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}