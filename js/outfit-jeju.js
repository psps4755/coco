/* Haenyeo Coco: a wetsuit, a round diving mask and the float of a Jeju diver. Same units as coco-parts.js. */
(function (root) {
  const { parts } = root.Coco
  const { bake, still, stroke, draw, mix, smooth, TAU } = root.Coco.fur

  const SUIT = (y) => mix([66, 78, 102], [22, 28, 46], smooth(-640, -120, y))
  const hoodEdge = (x, y) => Math.hypot(x / 232, (y + 464) / 186)

  const tint = {
    body(x, y, fur) {
      const edge = hoodEdge(x, y)
      const suit = mix(SUIT(y), [104, 120, 150], 0.45 * smooth(0.7, 1, Math.abs(x) / 277) + 0.55 * (1 - smooth(1.02, 1.09, edge)))
      return mix(fur, suit, smooth(0.985, 1.015, edge))
    },
    arm: (x, y, fur) => mix(fur, mix(SUIT(-520), SUIT(-200), smooth(-120, 30, y)), smooth(-128, -122, y)),
    foot: (x, y) => mix([52, 168, 172], [16, 104, 116], smooth(-110, 0, y)),
  }

  const MASK = 'M-232,-488 C-232,-554 -160,-570 0,-570 C160,-570 232,-554 232,-488 C232,-424 176,-396 104,-396 C62,-396 44,-418 0,-418 C-44,-418 -62,-396 -104,-396 C-176,-396 -232,-424 -232,-488 Z'

  /* One big round-cornered glass, the way haenyeo masks are made. */
  function drawMask(ctx) {
    const mask = new Path2D(MASK)
    ;[-1, 1].forEach((side) => stroke(ctx, `M${side * 226},-498 L${side * 262},-508`, '#1a2136', 40))
    const glass = ctx.createLinearGradient(-200, -580, 200, -400)
    glass.addColorStop(0, 'rgba(190,240,255,.46)')
    glass.addColorStop(0.45, 'rgba(150,224,250,.12)')
    glass.addColorStop(1, 'rgba(96,196,240,.34)')
    ctx.fillStyle = glass
    ctx.fill(mask)
    ctx.save()
    ctx.clip(mask)
    ctx.lineCap = 'butt'
    ;[[-196, 26], [-150, 10], [128, 18]].forEach(([x, width]) => {
      ctx.strokeStyle = 'rgba(255,255,255,.5)'
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(x - 34, -390)
      ctx.lineTo(x + 46, -596)
      ctx.stroke()
    })
    ctx.restore()
    ctx.save()
    ctx.shadowColor = 'rgba(60,22,4,.6)'
    ctx.shadowBlur = 14
    ctx.shadowOffsetY = 5
    ctx.strokeStyle = '#1a2136'
    ctx.lineWidth = 30
    ctx.stroke(mask)
    ctx.restore()
    const rim = ctx.createLinearGradient(0, -590, 0, -395)
    rim.addColorStop(0, '#7cebe4')
    rim.addColorStop(0.5, '#27b1b4')
    rim.addColorStop(1, '#12818a')
    ctx.strokeStyle = rim
    ctx.lineWidth = 13
    ctx.stroke(mask)
    stroke(ctx, 'M-206,-534 C-176,-560 -110,-567 -30,-569', 'rgba(255,255,255,.75)', 5)
  }

  const BELT = 'M-279,-262 Q0,-196 279,-262 L276,-212 Q0,-146 -276,-212 Z'
  const bakeBelt = (run = bake) => run({ x: -282, y: -266, w: 564, h: 100 }, new Path2D(BELT), {
    shade: (x) => mix([250, 246, 236], [206, 200, 190], smooth(0.5, 1, Math.abs(x) / 277)), direction: () => 0.1,
    length: 5, density: 0.5, width: 1.2, contrast: 0.6, seed: 83, after: drawWeights,
  })

  const WEIGHT = 'M-12,-29 H12 Q24,-29 24,-17 V17 Q24,29 12,29 H-12 Q-24,29 -24,17 V-17 Q-24,-29 -12,-29 Z'
  function drawWeights(ctx) {
    ;[-168, -84, 0, 84, 168].forEach((x) => {
      const y = -204 - (x / 279) ** 2 * 33
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(-(x / 279) * 0.23)
      const metal = ctx.createLinearGradient(0, -28, 0, 28)
      metal.addColorStop(0, '#b9c2cd')
      metal.addColorStop(1, '#6d7886')
      ctx.shadowColor = 'rgba(10,14,28,.5)'
      ctx.shadowBlur = 8
      ctx.fillStyle = metal
      ctx.fill(new Path2D(WEIGHT))
      ctx.restore()
    })
  }

  /* A dried gourd, the traditional haenyeo float. */
  const GOURD = 'M0,-112 C30,-112 40,-96 62,-86 C108,-66 128,-28 124,10 C118,58 66,80 0,80 C-66,80 -118,58 -124,10 C-128,-28 -108,-66 -62,-86 C-40,-96 -30,-112 0,-112 Z'
  function bakeFloat(run = bake) {
    return run({ x: -128, y: -114, w: 256, h: 196 }, new Path2D(GOURD), {
      shade: (x, y) => mix([255, 238, 184], [214, 158, 82], smooth(10, 165, Math.hypot(x + 42, y + 50))),
      direction: (x, y) => Math.atan2(y + 10, x), length: 4.5, density: 0.5, width: 1.15, contrast: 0.45, seed: 89,
    })
  }

  const ROPES = ['M0,-108 C-52,-88 -96,-40 -98,34', 'M0,-108 C52,-88 96,-40 98,34', 'M0,-108 C-16,-60 -20,-10 -18,56', 'M0,-108 C16,-60 20,-10 18,56']
  const rope = (ctx, d, width) => {
    stroke(ctx, d, '#7a4a22', width + 5)
    stroke(ctx, d, '#c08a4a', width)
  }

  const BAG = 'M-126,36 C-176,120 -132,236 0,240 C132,236 176,120 126,36 Z'
  const SHELLS = [[-66, 126, 40, '#6f8a86'], [66, 130, 42, '#a07e62'], [0, 122, 40, '#c79a72'], [-44, 188, 44, '#a07e62'], [44, 192, 42, '#6f8a86']]

  /* The catch: conch-like shells inside the net bag. */
  function drawShell(ctx, [x, y, r, color]) {
    const shade = ctx.createRadialGradient(x - r * 0.4, y - r * 0.5, 2, x, y, r)
    shade.addColorStop(0, '#f0e2cf')
    shade.addColorStop(1, color)
    ctx.fillStyle = shade
    ctx.beginPath()
    ctx.arc(x, y, r, 0, TAU)
    ctx.fill()
    ctx.strokeStyle = 'rgba(60,44,34,.5)'
    ctx.lineWidth = 3
    ctx.beginPath()
    for (let a = 0; a < TAU * 1.9; a += 0.2) ctx.lineTo(x + Math.cos(a) * r * (0.92 - a * 0.075), y + Math.sin(a) * r * (0.92 - a * 0.075))
    ctx.stroke()
  }

  function drawNet(ctx) {
    const bag = new Path2D(BAG)
    ctx.save()
    ctx.fillStyle = 'rgba(16,70,72,.3)'
    ctx.fill(bag)
    ctx.clip(bag)
    SHELLS.forEach((shell) => drawShell(ctx, shell))
    ctx.strokeStyle = '#1f6f66'
    ctx.lineWidth = 4.5
    ctx.beginPath()
    for (let i = -10; i <= 10; i += 1) {
      ctx.moveTo(i * 44 - 90, 30)
      ctx.lineTo(i * 44 + 90, 244)
      ctx.moveTo(i * 44 + 90, 30)
      ctx.lineTo(i * 44 - 90, 244)
    }
    ctx.stroke()
    ctx.restore()
    stroke(ctx, BAG, '#1f6f66', 7)
  }

  const drawRopes = (ctx) => {
    ROPES.forEach((d) => rope(ctx, d, 7))
    rope(ctx, 'M-138,30 C-96,82 96,82 138,30', 15)
  }

  const costume = {
    mouthDrop: 56,
    onBody: (ctx, sprites) => draw(ctx, sprites.belt),
    onFace: (ctx, sprites) => draw(ctx, sprites.mask),
    inFront(ctx, sprites, time) {
      ctx.save()
      ctx.translate(262, -262 + Math.sin(time * 1.9) * 7)
      ctx.rotate(Math.sin(time * 1.4) * 0.06)
      ctx.scale(0.8, 0.8)
      draw(ctx, sprites.net)
      draw(ctx, sprites.float)
      draw(ctx, sprites.ropes)
      ctx.restore()
    },
  }

  const { recipes, bodyShade } = parts.create({ colors: parts.ORANGE, tint })
  const jeju = {
    shade: bodyShade,
    costume,
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot, belt: bakeBelt, float: bakeFloat,
      net: () => still({ x: -172, y: 26, w: 344, h: 222 }, drawNet),
      ropes: () => still({ x: -150, y: -120, w: 300, h: 210 }, drawRopes),
      mask: () => still({ x: -290, y: -606, w: 580, h: 230 }, drawMask),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, jeju } }
})(window)
