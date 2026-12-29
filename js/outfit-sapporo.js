/* Snowman Coco: snowy fur, a carrot nose, coal buttons, a knitted hat, scarf and mittens, and falling snow. */
(function (root) {
  const { parts } = root.Coco
  const { bake, still, stroke, draw, mix, smooth, TAU } = root.Coco.fur

  const SNOW = {
    sky: [255, 255, 255], face: [244, 250, 255], chin: [226, 240, 252], belly: [180, 208, 236], edge: [216, 232, 248],
    limb: [226, 240, 252], limbDark: [172, 202, 232], brow: [[70, 62, 66], [40, 34, 40]], pad: [188, 214, 238],
  }
  const RED = [222, 62, 62]
  const rib = (v) => 0.5 + 0.5 * Math.sin(v)
  const tint = {
    arm: (x, y, fur) => mix(fur, mix(RED, [160, 26, 40], 0.7 * smooth(-200, -110, y) + 0.2 * rib(x / 4)), smooth(-112, -118, y)),
    foot: (x, y) => mix([92, 70, 58], [52, 38, 32], smooth(-110, 0, y)),
  }

  const HAT = 'M-252,-590 C-256,-704 -150,-792 0,-792 C150,-792 256,-704 252,-590 C150,-560 -150,-560 -252,-590 Z'
  const BRIM = 'M-268,-612 C-150,-574 150,-574 268,-612 L274,-548 C150,-508 -150,-508 -274,-548 Z'
  /* Knitted stripes with a row of white diamonds. */
  function knit(x, y) {
    const row = y + x * x * -0.0004
    const diamond = Math.abs(((x + 1000) % 68) - 34) + Math.abs(row + 676) * 1.15 < 25
    const band = smooth(-734, -728, row) * (1 - smooth(-722, -716, row))
    const wool = mix(RED, [168, 30, 44], 0.45 * rib(x / 5) + 0.3 * smooth(-760, -590, y))
    return mix(wool, [255, 250, 244], Math.max(band, diamond ? 1 : 0))
  }
  const bakeHat = (run = bake) => run({ x: -260, y: -796, w: 520, h: 236 }, new Path2D(HAT), {
    shade: knit, direction: (x) => Math.PI / 2 - x * 0.003, length: 5, density: 0.55, width: 1.3, contrast: 0.6, seed: 171,
  })
  const bakeBrim = () => bake({ x: -278, y: -616, w: 556, h: 104 }, new Path2D(BRIM), {
    shade: (x) => mix([255, 252, 246], [204, 208, 218], 0.75 * rib(x / 6.5)),
    direction: () => Math.PI / 2, length: 5, density: 0.6, width: 1.3, contrast: 0.5, seed: 173,
  })
  function bakePom() {
    const ball = new Path2D()
    ball.arc(0, 0, 58, 0, TAU)
    return bake({ x: -60, y: -60, w: 120, h: 120 }, ball, {
      shade: (x, y) => mix([255, 255, 255], [198, 208, 226], smooth(10, 70, Math.hypot(x + 20, y + 24))),
      direction: (x, y) => Math.atan2(y, x), length: 15, density: 0.55, width: 1.6, contrast: 0.7, seed: 177,
    })
  }

  const SCARF = 'M-274,-330 C-180,-244 180,-244 274,-330 L280,-256 C190,-162 -190,-162 -280,-256 Z'
  const TAIL = 'M-150,-216 C-176,-180 -188,-120 -178,-60 L-96,-54 C-104,-110 -96,-170 -66,-198 Z'
  const bakeScarf = (run = bake) => {
    const path = new Path2D(SCARF)
    path.addPath(new Path2D(TAIL))
    return run({ x: -284, y: -334, w: 568, h: 284 }, path, {
      shade(x, y) {
        const along = x < -60 && y > -190 ? y : x // the tail hangs, so its stripes lie across it
        const stripe = Math.sin(along / 15) > 0.35
        return mix(stripe ? [255, 250, 244] : RED, [120, 24, 44], 0.28 * rib((x + y) / 4))
      },
      direction: (x) => 0.2 - x * 0.001, length: 5.5, density: 0.55, width: 1.3, contrast: 0.55, seed: 179,
    })
  }

  function drawNose(ctx) {
    const carrot = ctx.createLinearGradient(0, -30, 0, 34)
    carrot.addColorStop(0, '#ffb04e')
    carrot.addColorStop(1, '#ea6a14')
    ctx.save()
    ctx.shadowColor = 'rgba(70,60,90,.5)'
    ctx.shadowBlur = 10
    ctx.shadowOffsetY = 7
    ctx.fillStyle = carrot
    ctx.fill(new Path2D('M-24,-22 C-6,-38 22,-30 30,-8 C54,-4 86,10 108,28 C78,36 34,38 4,30 C-24,24 -40,-4 -24,-22 Z'))
    ctx.restore()
    stroke(ctx, 'M10,-14 Q16,-4 14,8 M42,2 Q47,10 44,20 M70,14 Q73,19 71,26', 'rgba(170,70,6,.6)', 5)
  }

  function drawButtons(ctx) {
    ;[[0, -146], [0, -92]].forEach(([x, y]) => {
      const coal = ctx.createRadialGradient(x - 7, y - 8, 1, x, y, 21)
      coal.addColorStop(0, '#6d7384')
      coal.addColorStop(1, '#23262f')
      ctx.save()
      ctx.shadowColor = 'rgba(40,60,100,.45)'
      ctx.shadowBlur = 7
      ctx.fillStyle = coal
      ctx.beginPath()
      ctx.arc(x, y, 20, 0, TAU)
      ctx.fill()
      ctx.restore()
    })
  }

  /* Snowflakes drift down around Coco and start again at the top. */
  const FLAKES = [[-330, 0, 13], [-262, 420, 9], [308, 160, 12], [352, 560, 9], [-372, 640, 10], [236, 760, 8]]
  const drawFlakes = (ctx, _sprites, time) => FLAKES.forEach(([x, start, r]) => {
    const fall = (start + time * 46) % 860
    const at = [x + Math.sin(time * 0.9 + start) * 16, -880 + fall]
    ctx.save()
    ctx.translate(...at)
    ctx.rotate(time * 0.4 + start)
    for (let i = 0; i < 3; i += 1) { ctx.rotate(Math.PI / 3); stroke(ctx, `M0,${-r} V${r}`, '#a9cdee', 5) }
    ctx.restore()
  })

  const { recipes, bodyShade } = parts.create({ colors: SNOW, tint })
  const sapporo = {
    shade: bodyShade,
    costume: {
      faceDrop: 40,
      mouthDrop: 22,
      behind: drawFlakes,
      onBody(ctx, sprites) {
        draw(ctx, sprites.buttons)
        draw(ctx, sprites.scarf)
        draw(ctx, sprites.hat)
        draw(ctx, sprites.brim)
        ctx.save()
        ctx.translate(0, -806)
        draw(ctx, sprites.pom)
        ctx.restore()
      },
      onFace(ctx, sprites) {
        ctx.save()
        ctx.translate(-8, -436)
        draw(ctx, sprites.nose)
        ctx.restore()
      },
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot, brow: recipes.brow, pads: recipes.pads,
      hat: bakeHat, brim: bakeBrim, pom: bakePom, scarf: bakeScarf,
      nose: () => still({ x: -50, y: -50, w: 176, h: 110 }, drawNose),
      buttons: () => still({ x: -40, y: -180, w: 80, h: 120 }, drawButtons),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, sapporo } }
})(window)
