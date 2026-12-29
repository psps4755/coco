/* Liberty Coco: copper-green fur in folds, a spiked crown, a torch and a tablet. */
(function (root) {
  const { parts } = root.Coco
  const { still, stroke, draw, mix, smooth, TAU } = root.Coco.fur

  const MINT = {
    sky: [206, 244, 224], face: [156, 222, 196], chin: [134, 206, 180], belly: [78, 158, 138], edge: [120, 196, 172],
    limb: [138, 208, 184], limbDark: [76, 154, 134], brow: [[34, 92, 80], [18, 62, 54]], pad: [96, 176, 154],
  }
  /* Robe folds sweeping from one shoulder across the belly. */
  const fold = (x, y) => 0.5 + 0.5 * Math.sin((y * 0.72 + x * 0.62 - x * x * 0.0006) / 15)
  const tint = {
    body(x, y, fur) {
      const robe = smooth(-318, -296, y - x * x * 0.0005)
      return mix(fur, mix([62, 140, 122], [176, 232, 210], fold(x, y)), robe * 0.72)
    },
  }

  const copper = (ctx, top, bottom) => {
    const shade = ctx.createLinearGradient(0, top, 0, bottom)
    shade.addColorStop(0, '#d9f7e8')
    shade.addColorStop(0.45, '#7cc9ae')
    shade.addColorStop(1, '#3f8f7b')
    return shade
  }

  function drawCrown(ctx) {
    const rays = [-57, -38, -19, 0, 19, 38, 57]
    rays.forEach((angle) => {
      ctx.save()
      ctx.translate(0, -470)
      ctx.rotate((angle * Math.PI) / 180)
      const tip = -412 + Math.abs(angle) * 0.5
      ctx.shadowColor = 'rgba(12,60,50,.4)'
      ctx.shadowBlur = 8
      ctx.fillStyle = copper(ctx, tip, -170)
      ctx.fill(new Path2D(`M-21,-150 L-3,${tip} Q0,${tip - 6} 3,${tip} L21,-150 Z`))
      ctx.shadowColor = 'transparent'
      ctx.fillStyle = 'rgba(20,84,70,.3)'
      ctx.fill(new Path2D(`M0,-150 L0,${tip} L3,${tip} L21,-150 Z`))
      ctx.restore()
    })
    const band = new Path2D('M-238,-556 C-170,-642 170,-642 238,-556 L226,-520 C160,-598 -160,-598 -226,-520 Z')
    ctx.save()
    ctx.shadowColor = 'rgba(12,60,50,.5)'
    ctx.shadowBlur = 12
    ctx.shadowOffsetY = 5
    ctx.fillStyle = copper(ctx, -632, -520)
    ctx.fill(band)
    ctx.restore()
    ;[-150, -100, -50, 0, 50, 100, 150].forEach((x) => {
      ctx.fillStyle = '#2f7d69'
      ctx.beginPath()
      ctx.ellipse(x, -599 + x * x * 0.00115, 11, 9, 0, 0, TAU)
      ctx.fill()
    })
  }

  function drawTorch(ctx) {
    ctx.fillStyle = copper(ctx, -60, 90)
    ctx.fill(new Path2D('M-16,-40 L-10,88 Q0,96 10,88 L16,-40 Z'))
    ctx.fill(new Path2D('M-46,-78 L46,-78 L30,-38 L-30,-38 Z'))
    stroke(ctx, 'M-48,-80 L48,-80', '#a6e3cc', 13)
  }

  /* The flame flickers, so it is drawn live. */
  function drawFlame(ctx, time) {
    const sway = Math.sin(time * 7) * 5 + Math.sin(time * 11.3) * 3
    const flames = [['#ff9d1c', 1], ['#ffd34a', 0.68], ['#fff6cf', 0.36]]
    ctx.save()
    ctx.translate(0, -84)
    flames.forEach(([color, size]) => {
      ctx.fillStyle = color
      ctx.fill(new Path2D(`M0,0 C${-58 * size},${-4 * size} ${-54 * size},${-62 * size} ${-20 * size + sway},${-86 * size} C${-14 * size},${-112 * size} ${2 * size + sway},${-124 * size} ${8 * size + sway * 1.6},${-150 * size} C${18 * size + sway},${-112 * size} ${58 * size},${-80 * size} ${48 * size},${-36 * size} C${44 * size},${-10 * size} ${22 * size},0 0,0 Z`))
    })
    ctx.restore()
  }

  function drawTablet(ctx) {
    ctx.save()
    ctx.shadowColor = 'rgba(12,60,50,.5)'
    ctx.shadowBlur = 14
    ctx.shadowOffsetY = 5
    ctx.fillStyle = copper(ctx, -120, 120)
    ctx.fill(new Path2D('M-72,-112 Q0,-126 72,-112 Q82,-110 82,-98 V98 Q82,110 70,110 H-70 Q-82,110 -82,98 V-98 Q-82,-110 -72,-112 Z'))
    ctx.restore()
    stroke(ctx, 'M-62,-94 Q0,-106 62,-94 V90 H-62 Z', 'rgba(32,104,88,.55)', 5)
    ctx.fillStyle = '#216a59'
    ctx.textAlign = 'center'
    ctx.font = '700 64px "Avenir Next", Georgia, serif'
    ctx.fillText('10', 0, 8)
    ctx.font = '700 25px "Avenir Next", Georgia, serif'
    ctx.fillText('CORE', 0, 48)
  }

  const { recipes, bodyShade } = parts.create({ colors: MINT, tint })
  const newyork = {
    shade: bodyShade,
    costume: {
      faceDrop: 40,
      onBody(ctx, sprites) {
        ctx.save()
        ctx.translate(0, -22)
        draw(ctx, sprites.spikes)
        ctx.restore()
      },
      inHand(ctx, sprites, time) {
        drawFlame(ctx, time)
        draw(ctx, sprites.torch)
      },
      inFront(ctx, sprites, time) {
        ctx.save()
        ctx.translate(-232, -196 + Math.sin(time * 1.6) * 4)
        ctx.rotate(-0.17)
        draw(ctx, sprites.tablet)
        ctx.restore()
      },
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot, brow: recipes.brow, pads: recipes.pads,
      spikes: () => still({ x: -376, y: -892, w: 752, h: 386 }, drawCrown),
      torch: () => still({ x: -60, y: -92, w: 120, h: 190 }, drawTorch),
      tablet: () => still({ x: -90, y: -126, w: 180, h: 244 }, drawTablet),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, newyork } }
})(window)
