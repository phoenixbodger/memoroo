/**
 * Easing functions for smooth animations
 */

export const easing = {
  linear: t => t,
  easeInQuad: t => t * t,
  easeOutQuad: t => t * (2 - t),
  easeInOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
  easeInCubic: t => t * t * t,
  easeOutCubic: t => (--t) * t * t + 1,
  easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
  easeInQuart: t => t * t * t * t,
  easeOutQuart: t => 1 - (--t) * t * t * t,
  easeInOutQuart: t => t < 0.5 ? 8 * t * t * t * t : 1 - 8 * (--t) * t * t * t,
  easeInQuint: t => t * t * t * t * t,
  easeOutQuint: t => 1 + (--t) * t * t * t * t,
  easeInOutQuint: t => t < 0.5 ? 16 * t * t * t * t * t : 1 + 16 * (--t) * t * t * t * t,
  easeInSine: t => 1 - Math.cos(t * Math.PI / 2),
  easeOutSine: t => Math.sin(t * Math.PI / 2),
  easeInOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  easeInExpo: t => t === 0 ? 0 : Math.pow(2, 10 * (t - 1)),
  easeOutExpo: t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
  easeInOutExpo: t => t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2,
  easeInCirc: t => 1 - Math.sqrt(1 - t * t),
  easeOutCirc: t => Math.sqrt(1 - (--t) * t),
  easeInOutCirc: t => t < 0.5 ? (1 - Math.sqrt(1 - 4 * t * t)) / 2 : (Math.sqrt(1 - (-2 * t + 2) * (-2 * t + 2)) + 1) / 2,
  easeInBack: t => t * t * (2.70158 * t - 1.70158),
  easeOutBack: t => 1 + (--t) * t * (2.70158 * t + 1.70158),
  easeInOutBack: t => t < 0.5
    ? (t * 2) * (t * 2) * (3.5949095 * t * 2 - 2.5949095) / 2
    : 1 + (t * 2 - 2) * (t * 2 - 2) * (3.5949095 * (t * 2 - 2) + 2.5949095) / 2,
  easeOutElastic: t => {
    if (t === 0) return 0
    if (t === 1) return 1
    const p = 0.3
    return Math.pow(2, -10 * t) * Math.sin((t - p / 4) * (2 * Math.PI) / p) + 1
  },
  easeOutBounce: t => {
    const n1 = 7.5625
    const d1 = 2.75
    if (t < 1 / d1) return n1 * t * t
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375
    return n1 * (t -= 2.625 / d1) * t + 0.984375
  }
}

/**
 * Animate a value over time with easing
 */
export function animateValue({ from, to, duration, easing: easeFn = easing.easeOutCubic, onUpdate, onComplete }) {
  const startTime = performance.now()
  function step(now) {
    const elapsed = now - startTime
    const progress = Math.min(elapsed / duration, 1)
    const eased = easeFn(progress)
    const current = from + (to - from) * eased
    onUpdate(current)
    if (progress < 1) {
      requestAnimationFrame(step)
    } else if (onComplete) {
      onComplete()
    }
  }
  requestAnimationFrame(step)
}

/**
 * Animate multiple values simultaneously
 */
export function animateValues({ from, to, duration, easing: easeFn = easing.easeOutCubic, onUpdate, onComplete }) {
  const keys = Object.keys(from)
  const startTime = performance.now()
  function step(now) {
    const elapsed = now - startTime
    const progress = Math.min(elapsed / duration, 1)
    const eased = easeFn(progress)
    const current = {}
    for (const key of keys) {
      current[key] = from[key] + (to[key] - from[key]) * eased
    }
    onUpdate(current)
    if (progress < 1) {
      requestAnimationFrame(step)
    } else if (onComplete) {
      onComplete()
    }
  }
  requestAnimationFrame(step)
}