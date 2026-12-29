/* Procedural fur: bakes each body part into a sprite, one hair stroke at a time.
   Coordinates are "Coco units" (u): origin between the feet, y is up-negative. */
(function (root) {
  const SPRITE_SCALE = 2
  const TAU = Math.PI * 2

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const lerp = (a, b, t) => a + (b - a) * t
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
  const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))
  const rgb = (c, a = 1) =>
    `rgba(${c.map((v) => Math.round(clamp(v, 0, 255))).join(',')},${a})`

  function random(seed) {
    let s = seed >>> 0
    return () => {
      s = (s + 0x6d2b79f5) >>> 0
      let t = Math.imul(s ^ (s >>> 15), 1 | s)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  // Cheap smooth field used for clumping and swirl.
  const field = (x, y) =>
    (Math.sin(x * 0.043 + Math.sin(y * 0.031) * 2) + Math.sin(y * 0.052 - x * 0.021 + 1.7) +
      Math.sin((x + y) * 0.097 + 0.6) * 0.6) / 2.6

  function makeCanvas(w, h) {
    const c = document.createElement('canvas')
    c.width = Math.ceil(w)
    c.height = Math.ceil(h)
    return c
  }

  function paintBase(ctx, box, path, shade) {
    const cell = 6
    const small = makeCanvas(box.w / cell, box.h / cell)
    const sctx = small.getContext('2d')
    const img = sctx.createImageData(small.width, small.height)
    for (let j = 0; j < small.height; j += 1) {
      for (let i = 0; i < small.width; i += 1) {
        const c = shade(box.x + (i + 0.5) * cell, box.y + (j + 0.5) * cell)
        const o = (j * small.width + i) * 4
        img.data.set([c[0] * 0.92, c[1] * 0.92, c[2] * 0.94, 255], o)
      }
    }
    sctx.putImageData(img, 0, 0)
    ctx.save()
    ctx.clip(path)
    ctx.drawImage(small, box.x, box.y, small.width * cell, small.height * cell)
    ctx.restore()
  }

  const HAIRS_PER_STEP = 500
  const STEP_MS = 5

  function* paintHairs(ctx, box, path, options) {
    const { shade, direction, length = 15, density = 0.13, width = 1.7, contrast = 1, seed = 7 } = options
    const rand = random(seed)
    const probe = makeCanvas(1, 1).getContext('2d')
    const count = Math.round(box.w * box.h * density)
    ctx.lineCap = 'round'
    for (let i = 0; i < count; i += 1) {
      if (i % HAIRS_PER_STEP === HAIRS_PER_STEP - 1) yield
      const x = box.x + rand() * box.w
      const y = box.y + rand() * box.h
      if (!probe.isPointInPath(path, x, y)) continue
      const angle = direction(x, y) + field(x, y) * 0.5 + (rand() - 0.5) * 0.8
      const len = length * (0.55 + rand() * 0.7)
      const bend = (rand() - 0.5) * 0.7
      const late = i / count
      const light = 1 + contrast * ((rand() - 0.5) * 0.26 + field(x * 2.3, y * 2.3) * 0.05 + (late - 0.5) * 0.1)
      ctx.strokeStyle = rgb(shade(x, y).map((v) => v * light), 0.8)
      ctx.lineWidth = width * lerp(1.25, 0.6, late) * (0.7 + rand() * 0.6)
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(
        x + Math.cos(angle) * len * 0.5, y + Math.sin(angle) * len * 0.5,
        x + Math.cos(angle + bend) * len, y + Math.sin(angle + bend) * len,
      )
      ctx.stroke()
    }
  }

  const shrink = (sprite) => {
    const half = makeCanvas(sprite.canvas.width / 2, sprite.canvas.height / 2)
    const ctx = half.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(sprite.canvas, 0, 0, half.width, half.height)
    return { ...sprite, canvas: half }
  }

  function spriteCanvas(box) {
    const margin = 26
    const canvas = makeCanvas((box.w + margin * 2) * SPRITE_SCALE, (box.h + margin * 2) * SPRITE_SCALE)
    const ctx = canvas.getContext('2d')
    ctx.scale(SPRITE_SCALE, SPRITE_SCALE)
    ctx.translate(margin - box.x, margin - box.y)
    return { ctx, sprite: { canvas, x: box.x - margin, y: box.y - margin, w: box.w + margin * 2, h: box.h + margin * 2 } }
  }

  /* Both sizes, so small Cocos are drawn from the pre-reduced copy. */
  const sizes = (sprite) => ({ full: sprite, half: shrink(sprite) })

  function* bakeSteps(box, path, options) {
    const { ctx, sprite } = spriteCanvas(box)
    paintBase(ctx, box, path, options.shade)
    yield* paintHairs(ctx, box, path, options)
    if (options.after) options.after(ctx)
    return sizes(sprite)
  }

  /* Bakes in one go. */
  function bake(box, path, options) {
    const steps = bakeSteps(box, path, options)
    let step = steps.next()
    while (!step.done) step = steps.next()
    return step.value
  }

  /* Runs a bake a few milliseconds at a time, so the animation on screen keeps moving. */
  async function finish(steps) {
    let step = { done: false }
    while (!step.done) {
      await new Promise((resolve) => setTimeout(resolve, 12))
      const until = performance.now() + STEP_MS
      do step = steps.next(); while (!step.done && performance.now() < until)
    }
    return step.value
  }

  /* A sprite of something that is painted, not grown. */
  function still(box, paint) {
    const { ctx, sprite } = spriteCanvas(box)
    paint(ctx)
    return sizes(sprite)
  }

  function stroke(ctx, d, color, width) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.stroke(new Path2D(d))
  }

  const draw = (ctx, sprite) => ctx.drawImage(sprite.canvas, sprite.x, sprite.y, sprite.w, sprite.h)

  root.Coco = {
    ...(root.Coco || {}),
    fur: { bake, bakeSteps, finish, still, stroke, draw, random, clamp, lerp, smooth, mix, rgb, makeCanvas, TAU },
  }
})(window)
