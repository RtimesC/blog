const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

const filters = document.querySelector('.work-filters')
if (filters) {
  const options = [...filters.querySelectorAll('button')]
  const cards = [...document.querySelectorAll('.project-card')]
  const status = document.querySelector('#project-status')
  filters.hidden = false
  filters.addEventListener('click', event => {
    const option = event.target.closest('button')
    if (!option || option.getAttribute('aria-pressed') === 'true') return
    for (const button of options) {
      button.setAttribute('aria-pressed', String(button === option))
    }
    const category = option.dataset.filter
    let count = 0
    for (const card of cards) {
      const matches = !category || card.dataset.category === category
      card.hidden = !matches
      if (matches) {
        count++
        card.classList.remove('awaiting-reveal')
      }
    }
    status.textContent = `${count} ${count === 1 ? 'project' : 'projects'} shown.`
  })
}

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.remove('awaiting-reveal')
      observer.unobserve(entry.target)
    }
  }, { rootMargin: '0px 0px 12% 0px' })

  for (const element of document.querySelectorAll('[data-reveal]')) {
    if (element.getBoundingClientRect().top < innerHeight) continue
    element.classList.add('awaiting-reveal')
    observer.observe(element)
  }
}

const particleCanvas = document.querySelector('#hero-particles')
const particleContext = particleCanvas?.getContext('2d')
if (particleContext) drawHeroParticles(particleCanvas, particleContext)

function drawHeroParticles(canvas, context) {
  const duration = 4500
  const turn = Math.PI * 2
  const compact = matchMedia('(max-width: 700px)')
  const supportsIntersection = 'IntersectionObserver' in window
  let seed = 32
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  const colors = ['#73bcff', '#959aff', '#c2adff', '#edb7f1', '#f6dcd6']
  const particles = Array.from({ length: 2170 }, (_, index) => {
    const position = random()
    const depth = random() * 2 - 1
    const size = random()
    return {
      position,
      depth,
      size: .45 + 1.35 * size ** 3,
      alpha: .23 + .74 * size * random(),
      phase: random() * turn,
      color: colors[Math.min(colors.length - 1, Math.floor(random() ** 1.65 * colors.length))],
      upper: index % 3 !== 0,
      stray: index % 7 === 0,
    }
  })

  let width = 0
  let height = 0
  let elapsed = 0
  let previous = 0
  let raf = 0
  let inView = !supportsIntersection

  function paint() {
    const progress = reducedMotion.matches ? 1 : elapsed / duration
    const travel = 1 - (1 - progress) ** 2
    context.clearRect(0, 0, width, height)
    const count = compact.matches ? 1250 : particles.length
    const scale = compact.matches ? .86 : 1

    for (let index = 0; index < count; index++) {
      const { position, depth, size, alpha, phase, color, upper, stray } = particles[index]
      const u = position + .085 * (travel - 1) * (1 - position)
      const envelope = Math.max(0, Math.sin(Math.PI * position)) ** .4
      const wave = Math.sin((u * 1.18 + .63) * turn - (1 - travel) * 1.25)
      const fold = Math.cos((u * 1.05 + .24) * turn)
      const center = upper
        ? .62 - .26 * u + .17 * wave
        : .73 - .38 * u + .114 * Math.sin(u * turn + .92 - travel * .75)
      const spread = (upper ? .155 : .105) * (1 + .52 * fold) * envelope
      const sway = Math.sin(phase + travel * 3.2) * (1 - travel * .8)
      const scatter = stray ? depth * .175 + .045 * sway : 0
      const x = (.025 + u * .954 + depth * .056 * fold + .013 * sway) * width
      const y = (center + depth * spread + scatter + .009 * sway) * height
      const opacity = alpha * envelope * (stray ? .64 : 1) * (.54 + .46 * travel)
      const radius = size * scale
      context.fillStyle = color
      if (size > 1.66 && !compact.matches) {
        context.globalAlpha = opacity * .12
        context.beginPath()
        context.arc(x, y, radius * 2.4, 0, turn)
        context.fill()
      }
      context.globalAlpha = opacity
      context.beginPath()
      context.arc(x, y, radius, 0, turn)
      context.fill()
    }
    context.globalAlpha = 1
  }

  function update() {
    if (!inView || document.hidden || reducedMotion.matches || elapsed >= duration) {
      cancelAnimationFrame(raf)
      raf = 0
      previous = 0
    } else if (!raf) {
      raf = requestAnimationFrame(frame)
    }
  }

  function frame(now) {
    raf = 0
    if (!previous || now - previous >= 28) {
      if (previous) elapsed = Math.min(duration, elapsed + now - previous)
      previous = now
      paint()
    }
    update()
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect()
    const density = Math.min(devicePixelRatio || 1, compact.matches ? 1.5 : 2)
    width = bounds.width
    height = bounds.height
    canvas.width = Math.max(1, Math.round(width * density))
    canvas.height = Math.max(1, Math.round(height * density))
    context.setTransform(density, 0, 0, density, 0, 0)
    paint()
  }

  reducedMotion.addEventListener('change', () => {
    paint()
    update()
  })
  document.addEventListener('visibilitychange', update)
  if (supportsIntersection) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      update()
    }).observe(canvas)
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas)
  else window.addEventListener('resize', resize)
  resize()
  update()
}
