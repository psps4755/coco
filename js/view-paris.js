/* Paris: the Eiffel Tower and the roofs around it. */
(function (root) {
  const { dice } = root.Coco.ink
  const INK = '43,63,99'
  const outer = (t) => 0.208 * Math.exp(-3.03 * t)
  const inner = (t) => Math.max(0, 0.135 * Math.exp(-2.6 * t) - 0.035)

  function pen(ctx, h, seed) {
    const roll = dice(seed)
    const shake = () => (roll() - 0.5) * 0.0022 * h
    const at = (x, t) => [x * h, -t * h]
    const line = (x1, t1, x2, t2, width = 0.5, alpha = 0.75) => {
      const [ax, ay] = at(x1, t1)
      const [bx, by] = at(x2, t2)
      ctx.strokeStyle = `rgba(${INK},${alpha * (0.75 + roll() * 0.25)})`
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(ax + shake(), ay + shake())
      ctx.quadraticCurveTo((ax + bx) / 2 + shake(), (ay + by) / 2 + shake(), bx + shake(), by + shake())
      ctx.stroke()
    }
    return { line, at, roll }
  }

  function wash(ctx, h) {
    const side = (sign) => {
      ctx.beginPath()
      for (let t = 0; t <= 0.92; t += 0.02) ctx.lineTo(sign * outer(t) * h, -t * h)
      for (let t = 0.92; t >= 0; t -= 0.02) ctx.lineTo(sign * inner(t) * h, -t * h)
      ctx.closePath()
      ctx.fillStyle = `rgba(${INK},${sign > 0 ? 0.36 : 0.2})`
      ctx.fill()
    }
    side(-1)
    side(1)
  }

  /* Crossed iron between two edges, floor by floor. */
  function lattice({ line }, from, to, step, left, right) {
    for (let t = from; t < to - 0.001; t += step(t)) {
      const n = Math.min(to, t + step(t))
      line(left(t), t, right(n), n, 0.42, 0.7)
      line(right(t), t, left(n), n, 0.42, 0.7)
      line(left(n), n, right(n), n, 0.4, 0.6)
      const [m, k] = [(left(t) + right(t)) / 2, (left(n) + right(n)) / 2]
      line(m, t, k, n, 0.3, 0.45)
    }
  }

  function edges({ line }, from, to, edge, width) {
    for (let t = from; t < to; t += 0.02) line(edge(t), t, edge(Math.min(to, t + 0.02)), Math.min(to, t + 0.02), width, 0.95)
  }

  function platform(ctx, tools, h, t, half, height) {
    const [x, y] = tools.at(-half, t + height)
    ctx.fillStyle = '#e9ebef'
    ctx.fillRect(x, y, half * 2 * h, height * h)
    ctx.fillStyle = `rgba(${INK},.3)`
    ctx.fillRect(x, y, half * 2 * h, height * h)
    ;[t, t + height * 0.55, t + height].forEach((level) => tools.line(-half, level, half, level, 0.7, 0.95))
    const posts = Math.max(4, Math.round(half * 130))
    for (let i = 0; i <= posts; i += 1) tools.line(-half + (2 * half * i) / posts, t, -half + (2 * half * i) / posts, t + height, 0.35, 0.7)
  }

  function arch({ line }) {
    const point = (a, r) => [Math.cos(a) * 0.1 * r, 0.035 + Math.sin(a) * 0.128 * r]
    for (let i = 0; i < 22; i += 1) {
      const [a, b] = [i, i + 1].map((n) => (Math.PI * n) / 22)
      ;[1, 1.1].forEach((r) => line(...point(a, r), ...point(b, r), 0.6, 0.9))
      line(...point(a, 1), ...point(b, 1.1), 0.35, 0.7)
    }
  }

  function tower(ctx, h) {
    const tools = pen(ctx, h, 7)
    wash(ctx, h)
    ;[-1, 1].forEach((s) => {
      lattice(tools, 0, 0.19, () => 0.027, (t) => s * outer(t), (t) => s * inner(t))
      lattice(tools, 0.21, 0.38, () => 0.022, (t) => s * outer(t), (t) => s * inner(t))
      edges(tools, 0, 0.92, (t) => s * outer(t), 0.85)
      edges(tools, 0, 0.5, (t) => s * inner(t), 0.6)
    })
    lattice(tools, 0.396, 0.9, (t) => 0.026 - t * 0.012, (t) => -outer(t), outer)
    arch(tools)
    platform(ctx, tools, h, 0.186, 0.128, 0.026)
    platform(ctx, tools, h, 0.378, 0.074, 0.018)
    platform(ctx, tools, h, 0.905, 0.02, 0.016)
    ctx.fillStyle = `rgba(${INK},.85)`
    ctx.beginPath()
    ctx.ellipse(0, -0.925 * h, 0.011 * h, 0.018 * h, 0, Math.PI, 0)
    ctx.fill()
    tools.line(0, 0.93, 0, 1.03, 0.8, 1)
    ;[-1, 1].forEach((s) => tools.line(s * 0.1, 0, s * 0.215, 0, 1.4, 0.95))
  }

  /* Roofs with dormers and rows of windows. */
  function roofs(ctx, { from, to, ground, height, seed, alpha }) {
    const roll = dice(seed)
    for (let x = from; x < to;) {
      const w = 13 + roll() * 13
      const h = height * (0.7 + roll() * 0.5)
      const top = ground - h
      ctx.fillStyle = `rgba(226,221,211,${alpha})`
      ctx.fillRect(x, top, w, h)
      ctx.fillStyle = `rgba(${INK},${0.42 * alpha})`
      ctx.beginPath()
      ctx.moveTo(x - 0.6, top)
      ctx.lineTo(x + 2, top - 6)
      ctx.lineTo(x + w - 2, top - 6)
      ctx.lineTo(x + w + 0.6, top)
      ctx.fill()
      ctx.fillStyle = `rgba(178,74,62,${0.5 * alpha})`
      ctx.fillRect(x + 3 + roll() * (w - 8), top - 9, 2.4, 3.4)
      ctx.fillStyle = `rgba(${INK},${0.55 * alpha})`
      for (let y = top + 3; y < ground - 3; y += 6) for (let c = x + 2.4; c < x + w - 2; c += 4) ctx.fillRect(c, y, 1.5, 3.1)
      ctx.strokeStyle = `rgba(${INK},${0.6 * alpha})`
      ctx.lineWidth = 0.4
      ctx.strokeRect(x, top, w, h)
      x += w
    }
  }

  function paris(ctx) {
    roofs(ctx, { from: 134, to: 280, ground: 214, height: 17, seed: 11, alpha: 0.5 })
    ctx.save()
    ctx.translate(174, 213)
    tower(ctx, 186)
    ctx.restore()
    roofs(ctx, { from: 128, to: 280, ground: 228, height: 15, seed: 5, alpha: 0.95 })
  }

  root.Coco = { ...root.Coco, views: { ...root.Coco.views, paris } }
})(window)
