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