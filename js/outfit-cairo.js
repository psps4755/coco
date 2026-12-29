/* Pharaoh Coco: a striped royal headcloth with a cobra, a jewelled collar, painted eyes, a small beard and an ankh. */
(function (root) {
  const { parts } = root.Coco
  const { still, stroke, draw, mix, smooth, TAU } = root.Coco.fur

  const BRONZE = {
    sky: [250, 206, 138], face: [236, 174, 98], chin: [224, 156, 80], belly: [250, 244, 230], edge: [214, 198, 172],
    limb: [226, 160, 84], limbDark: [176, 106, 42], brow: [[42, 34, 48], [20, 16, 28]], pad: [190, 118, 58],
  }
  const RINGS = [[240, 190, 60], [30, 96, 168], [240, 190, 60], [214, 70, 54], [240, 190, 60], [40, 150, 140], [240, 190, 60]]
  const tint = {
    /* The collar: rings of gold and stones around the neck, over a linen robe. */
    body(x, y, fur) {
      const line = y - x * x * 0.0006
      const ring = Math.floor((line + 322) / 15)
      if (ring < 0 || ring >= RINGS.length) return fur
      const bead = 0.5 + 0.5 * Math.sin(x / 5.2)
      return mix(RINGS[ring], ring % 2 ? [255, 255, 255] : [150, 92, 14], ring % 2 ? bead * 0.22 : 0.3 * smooth(0.5, 1, Math.abs(x) / 277))
    },
    arm: (x, y, fur) => mix(fur, mix([246, 200, 78], [30, 96, 168], smooth(0.6, 0.8, Math.abs(y + 98) / 14 > 0.6 ? 0 : 1)), smooth(-120, -117, y) * (1 - smooth(-80, -77, y))),
  }

  const [GOLD, BLUE] = ['#f4c544', '#2459a6']
  function cloth(ctx, path, stripes) {
    ctx.save()
    ctx.shadowColor = 'rgba(70,40,4,.42)'
    ctx.shadowBlur = 14
    ctx.shadowOffsetY = 5
    ctx.fillStyle = GOLD
    ctx.fill(path)
    ctx.restore()
    ctx.save()
    ctx.clip(path)
    stripes.forEach((d) => stroke(ctx, d, BLUE, 15))
    const shade = ctx.createLinearGradient(-340, 0, 340, 0)
    ;[[0, 'rgba(60,30,0,.4)'], [0.2, 'rgba(60,30,0,0)'], [0.36, 'rgba(255,255,255,.28)'], [0.5, 'rgba(255,255,255,0)'], [0.8, 'rgba(60,30,0,0)'], [1, 'rgba(60,30,0,.45)']].forEach(([at, c]) => shade.addColorStop(at, c))
    ctx.fillStyle = shade
    ctx.fill(path)
    ctx.restore()
  }

  /* The wide part behind the head. */
  const WINGS = 'M-150,-690 C-270,-650 -330,-520 -372,-372 C-330,-340 -270,-330 -200,-330 L200,-330 C270,-330 330,-340 372,-372 C330,-520 270,-650 150,-690 Z'
  const drawWings = (ctx) => cloth(ctx, new Path2D(WINGS), Array.from({ length: 10 }, (_, i) => [-1, 1].map((s) => `M${s * 120},${-690 + i * 36} L${s * 400},${-610 + i * 36}`).join(' ')))

  /* The cap over the forehead, and the two strips that fall on the chest. */
  const CAP = 'M-256,-536 C-262,-660 -150,-742 0,-742 C150,-742 262,-660 256,-536 C190,-622 -190,-622 -256,-536 Z'
  const STRIP = 'M-282,-560 C-262,-590 -240,-590 -226,-566 C-214,-480 -206,-360 -176,-224 L-262,-212 C-288,-320 -296,-450 -282,-560 Z'
  function drawCloth(ctx) {
    const mirror = STRIP.replace(/(-?\d+),(-?\d+)/g, (_, x, y) => `${-x},${y}`)
    ;[STRIP, mirror].forEach((d) => cloth(ctx, new Path2D(d), Array.from({ length: 11 }, (_, i) => `M-320,${-552 + i * 34} H320`)))
    cloth(ctx, new Path2D(CAP), [-216, -172, -128, -84, -40, 40, 84, 128, 172, 216].map((x) => `M${x * 0.36},-760 Q${x},-690 ${x * 1.26},-520`))
    stroke(ctx, 'M-250,-540 C-186,-618 186,-618 250,-540', '#fbe08a', 24)
    stroke(ctx, 'M-250,-530 C-186,-608 186,-608 250,-530', '#b57a14', 6)
    drawCobra(ctx)
  }

  function drawCobra(ctx) {
    ctx.save()
    ctx.translate(0, -604)
    ctx.shadowColor = 'rgba(70,40,4,.5)'
    ctx.shadowBlur = 9
    ctx.fillStyle = '#f6cc4e'
    ctx.fill(new Path2D('M-16,10 C-46,-20 -44,-74 -22,-98 C-10,-112 10,-112 22,-98 C44,-74 46,-20 16,10 Z'))
    ctx.shadowColor = 'transparent'
    ;[['#2459a6', -22, 20], ['#d6463a', -46, 14], ['#2f9c8e', -68, 10]].forEach(([color, y, w]) => stroke(ctx, `M${-w},${y} Q0,${y + 10} ${w},${y}`, color, 11))
    ;[-9, 9].forEach((x) => { ctx.fillStyle = '#2a1408'; ctx.beginPath(); ctx.arc(x, -92, 4.6, 0, TAU); ctx.fill() })
    ctx.restore()
  }

  function drawPaint(ctx) {
    ;[-1, 1].forEach((side) => {
      stroke(ctx, `M${side * 190},-452 C${side * 210},-446 ${side * 228},-450 ${side * 246},-466`, '#23202e', 17)
    })
  }

  function drawBeard(ctx) {
    const gold = ctx.createLinearGradient(-26, 0, 26, 0)
    gold.addColorStop(0, '#fbe08a')
    gold.addColorStop(1, '#c98a1c')
    ctx.save()
    ctx.shadowColor = 'rgba(70,40,4,.5)'
    ctx.shadowBlur = 9
    ctx.fillStyle = gold
    ctx.fill(new Path2D('M-24,0 H24 L30,86 C30,112 10,120 -8,112 C-26,106 -32,98 -30,86 Z'))
    ctx.restore()
    ;[20, 44, 68, 90].forEach((y) => stroke(ctx, `M-25,${y} Q0,${y + 9} 26,${y}`, BLUE, 8))
  }

  function drawAnkh(ctx) {
    ctx.rotate(0.14)
    const shape = 'M0,86 V-52 M-52,-46 H52 M0,-52 C-58,-92 -52,-170 0,-172 C52,-170 58,-92 0,-52'
    ctx.save()
    ctx.shadowColor = 'rgba(70,40,4,.45)'
    ctx.shadowBlur = 10
    stroke(ctx, shape, '#a86c10', 32)
    ctx.restore()
    stroke(ctx, shape, '#f4c544', 23)
    ctx.translate(-4, -3)
    stroke(ctx, shape, 'rgba(255,248,206,.85)', 6)
  }

  const { recipes, bodyShade } = parts.create({ colors: BRONZE, tint })
  const cairo = {
    shade: bodyShade,
    costume: {
      faceDrop: 34,
      backdrop: (ctx, sprites) => draw(ctx, sprites.wings),
      onBody: (ctx, sprites) => draw(ctx, sprites.cloth),
      onFace(ctx, sprites) {
        drawPaint(ctx)
        ctx.save()
        ctx.translate(0, -364)
        draw(ctx, sprites.beard)
        ctx.restore()
      },
      inHand: (ctx, sprites) => draw(ctx, sprites.ankh),
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot, brow: recipes.brow, pads: recipes.pads,
      wings: () => still({ x: -376, y: -700, w: 752, h: 376 }, drawWings),
      cloth: () => still({ x: -300, y: -750, w: 600, h: 550 }, drawCloth),
      beard: () => still({ x: -40, y: -6, w: 80, h: 130 }, drawBeard),
      ankh: () => still({ x: -90, y: -210, w: 180, h: 320 }, drawAnkh),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, cairo } }
})(window)
