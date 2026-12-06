/**
 * Lightweight canvas confetti - no dependencies
 * Respects prefers-reduced-motion
 */
export function createConfetti(container, options = {}) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReduced) return { destroy: () => {} }

  const {
    particleCount = 100,
    colors = ['#ff6b6b', '#4ecdc4', '#ffe66d', '#a8e6cf', '#ffa07a', '#c7ceea'],
    duration = 3000,
    gravity = 0.3,
    initialVelocity = 12,
    spread = Math.PI / 3
  } = options

  const canvas = document.createElement('canvas')
  canvas.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 9999;
  `
  container.appendChild(canvas)

  const ctx = canvas.getContext('2d')
  let width = 0
  let height = 0
  let particles = []
  let startTime = 0
  let rafId = null

  function resize() {
    width = canvas.width = window.innerWidth
    height = canvas.height = window.innerHeight
  }

  function createParticles() {
    particles = []
    const centerX = width / 2
    const centerY = height / 3
    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.random() - 0.5) * spread * 2 - Math.PI / 2
      const velocity = initialVelocity * (0.5 + Math.random() * 0.5)
      particles.push({
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        radius: 4 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.2
      })
    }
  }

  function animate(timestamp) {
    if (!startTime) startTime = timestamp
    const elapsed = timestamp - startTime

    if (elapsed > duration) {
      destroy()
      return
    }

    ctx.clearRect(0, 0, width, height)

    for (const p of particles) {
      p.vy += gravity
      p.x += p.vx
      p.y += p.vy
      p.rotation += p.rotationSpeed

      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rotation)
      ctx.fillStyle = p.color
      ctx.fillRect(-p.radius / 2, -p.radius / 2, p.radius, p.radius)
      ctx.restore()
    }

    // Remove particles that are off screen
    particles = particles.filter(p => p.y < height + 50 && p.x > -50 && p.x < width + 50)

    rafId = requestAnimationFrame(animate)
  }

  function destroy() {
    if (rafId) cancelAnimationFrame(rafId)
    canvas.remove()
  }

  window.addEventListener('resize', resize)
  resize()
  createParticles()
  rafId = requestAnimationFrame(animate)

  return { destroy }
}

/**
 * Trigger confetti from a button click or game win
 */
export function burstConfetti(options = {}) {
  return createConfetti(document.body, options)
}