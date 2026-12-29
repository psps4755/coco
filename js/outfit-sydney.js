/* Koala Coco: grey fur, round tufted ears, a big leathery nose, a white bib and a sprig of eucalyptus. */
(function (root) {
  const { parts } = root.Coco
  const { bake, still, stroke, draw, mix, smooth, TAU } = root.Coco.fur

  const GREY = {
    sky: [206, 212, 222], face: [178, 186, 200], chin: [164, 172, 188], belly: [134, 142, 162], edge: [168, 176, 192],
    limb: [166, 174, 190], limbDark: [112, 120, 142], brow: [[84, 88, 106], [52, 56, 74]], pad: [92, 96, 114],
  }
  const tint = {
    body: (x, y, fur) => mix([250, 249, 246], fur, smooth(0.72, 1.04, Math.hypot(x / 178, (y + 196) / 148))),
    foot: (x, y, fur) => mix(fur, [92, 98, 120], smooth(-44, 0, y)),
  }

  /* Drawn for the right side; the left ear is its mirror image. */
  const EAR = 'M-70,86 C-122,40 -126,-54 -64,-98 C2,-142 104,-116 126,-36 C146,40 96,112 26,116 C-14,118 -48,108 -70,86 Z'
  const bakeEar = (run = bake) => run({ x: -126, y: -136, w: 272, h: 258 }, new Path2D(EAR), {
    shade: (x, y) => mix(mix([255, 238, 238], [232, 172, 184], smooth(70, 8, Math.hypot(x - 8, y - 4))), [176, 184, 200], smooth(64, 88, Math.hypot(x - 8, y - 2))),
    direction: (x, y) => Math.atan2(y - 10, x - 4), length: 17, density: 0.36, width: 1.5, contrast: 0.9, seed: 191,
  })

  const NOSE = 'M0,-86 C36,-86 52,-52 54,-14 C56,22 34,42 0,42 C-34,42 -56,22 -54,-14 C-52,-52 -36,-86 0,-86 Z'
  function drawNose(ctx) {
    const skin = ctx.createRadialGradient(-16, -48, 4, 0, -14, 78)
    skin.addColorStop(0, '#7a8096')
    skin.addColorStop(0.45, '#3f4457')
    skin.addColorStop(1, '#23273a')
    ctx.save()
    ctx.shadowColor = 'rgba(40,44,66,.5)'
    ctx.shadowBlur = 10
    ctx.shadowOffsetY = 5
    ctx.fillStyle = skin
    ctx.fill(new Path2D(NOSE))
    ctx.restore()
    ;[-1, 1].forEach((side) => stroke(ctx, `M${side * 14},24 Q${side * 26},10 ${side * 34},22`, '#10131f', 9))
    stroke(ctx, 'M-26,-50 Q-20,-66 -4,-70', 'rgba(255,255,255,.55)', 10)
  }

  const LEAVES = [[-4, -30, -62, 1], [2, -66, 48, 1.05], [-2, -98, -46, 0.95], [4, -126, 34, 0.9], [2, -148, -8, 0.86]]
  function drawSprig(ctx) {
    ctx.rotate(0.14)
    stroke(ctx, 'M-2,92 C4,20 -6,-60 4,-150', '#7a5836', 11)
    LEAVES.forEach(([x, y, angle, size]) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate((angle * Math.PI) / 180)
      ctx.scale(size, size)
      const green = ctx.createLinearGradient(-22, 0, 24, -100)
      green.addColorStop(0, '#4f9a78')
      green.addColorStop(1, '#a5d8ae')
      ctx.shadowColor = 'rgba(20,60,50,.35)'
      ctx.shadowBlur = 7
      ctx.fillStyle = green
      ctx.fill(new Path2D('M0,0 C-30,-30 -30,-78 6,-122 C30,-84 28,-30 0,0 Z'))
      ctx.shadowColor = 'transparent'
      stroke(ctx, 'M0,-6 C-4,-40 -2,-76 5,-106', 'rgba(255,255,255,.55)', 4)
      ctx.restore()
    })
    ;[[-14, 6], [12, -8], [-2, 16]].forEach(([x, y]) => {
      ctx.fillStyle = '#f2b8a0'
      ctx.beginPath()
      ctx.arc(x, y, 11, 0, TAU)
      ctx.fill()
    })
  }

  const { recipes, bodyShade } = parts.create({ colors: GREY, tint })
  const sydney = {
    shade: bodyShade,
    costume: {
      faceDrop: 6,
      mouthDrop: 34,
      backdrop(ctx, sprites, time) {
        ;[-1, 1].forEach((side) => {
          ctx.save()
          ctx.scale(side, 1)
          ctx.translate(232, -640)
          ctx.rotate(0.12 + Math.sin(time * 1.6 + side) * 0.03)
          ctx.scale(1.14, 1.14)
          draw(ctx, sprites.ear)
          ctx.restore()
        })
      },
      onFace(ctx, sprites) {
        ctx.save()
        ctx.translate(0, -446)
        draw(ctx, sprites.nose)
        ctx.restore()
      },
      inHand: (ctx, sprites) => draw(ctx, sprites.sprig),
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot, brow: recipes.brow, pads: recipes.pads,
      ear: bakeEar,
      nose: () => still({ x: -64, y: -96, w: 128, h: 150 }, drawNose),
      sprig: () => still({ x: -130, y: -290, w: 260, h: 400 }, drawSprig),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, sydney } }
})(window)
