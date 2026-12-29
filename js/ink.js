/* A shaky pen and light washes, for the city views on the boarding passes. Repeatable: the same seed draws the same picture. */
(function (root) {
  const INK = '43,63,99'

  function dice(seed) {
    let a = seed
    return () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296 }
  }
  const ink = (alpha) => `rgba(${INK},${alpha})`

  /* points: [[x, y], ...] in ticket units. */
  function pen(ctx, seed = 7) {
    const roll = dice(seed)
    const shake = () => (roll() - 0.5) * 0.55

    function line(x1, y1, x2, y2, width = 0.6, alpha = 0.8) {
      ctx.strokeStyle = ink(alpha * (0.78 + roll() * 0.22))
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(x1 + shake(), y1 + shake())
      ctx.quadraticCurveTo((x1 + x2) / 2 + shake(), (y1 + y2) / 2 + shake(), x2 + shake(), y2 + shake())
      ctx.stroke()
    }

    /* A closed shape: a wash of colour with an ink outline. */
    function shape(points, fill, width = 0.8) {
      ctx.fillStyle = fill
      ctx.beginPath()
      points.forEach(([x, y]) => ctx.lineTo(x, y))
      ctx.closePath()
      ctx.fill()
      if (width) points.forEach(([x, y], i) => { const [nx, ny] = points[(i + 1) % points.length]; line(x, y, nx, ny, width, 0.95) })
    }

    const box = (x, y, w, h, fill, width) => shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, width)

    /* A curved shape written as an SVG path. */
    function curve(d, fill, width = 0.8, alpha = 0.95) {
      const path = new Path2D(d)
      if (fill) { ctx.fillStyle = fill; ctx.fill(path) }
      if (!width) return
      ctx.strokeStyle = ink(alpha)
      ctx.lineWidth = width
      ctx.lineCap = 'round'
      ctx.stroke(path)
    }

    function dot(x, y, r, fill, width = 0) {
      ctx.fillStyle = fill
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
      if (!width) return
      ctx.strokeStyle = ink(0.95)
      ctx.lineWidth = width
      ctx.stroke()
    }

    function windows(x, y, w, h, cols, rows, { size = [1.4, 2.6], alpha = 0.6, color } = {}) {
      ctx.fillStyle = color || ink(alpha)
      for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) {
        ctx.fillRect(x + (w * (c + 0.5)) / cols - size[0] / 2, y + (h * (r + 0.5)) / rows - size[1] / 2, size[0], size[1])
      }
    }

    function waves(from, to, top, bottom) {
      ctx.lineCap = 'round'
      for (let y = top; y < bottom; y += 6) {
        for (let x = from + roll() * 12; x < to; x += 15 + roll() * 16) {
          const w = 6 + roll() * 7
          curve(`M${x},${y} q${w / 4},-2 ${w / 2},0 t${w / 2},0`, null, 0.55, 0.35 + roll() * 0.25)
        }
      }
    }

    return { line, shape, box, curve, dot, windows, waves, roll }
  }

  function gradient(ctx, x0, y0, x1, y1, stops) {
    const fill = ctx.createLinearGradient(x0, y0, x1, y1)
    stops.forEach(([at, color]) => fill.addColorStop(at, color))
    return fill
  }

  root.Coco = { ...root.Coco, ink: { pen, dice, ink, gradient } }
})(window)
