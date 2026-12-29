/* Golden Coco: metallic fur, a leather flying cap with goggles, a white scarf and a golden ticket. */
(function (root) {
  const { parts } = root.Coco
  const { bake, still, stroke, draw, mix, smooth, TAU } = root.Coco.fur

  const GOLD = {
    sky: [255, 240, 176], face: [248, 202, 74], chin: [238, 182, 50], belly: [184, 116, 16], edge: [226, 168, 52],
    limb: [236, 186, 66], limbDark: [164, 106, 20], brow: [[104, 62, 14], [70, 38, 6]], pad: [206, 144, 44],
  }
  const sheen = (x, y) => Math.max(0, Math.sin((x * 0.8 + y) / 62)) ** 5
  const capEdge = (x, y) => Math.hypot(x / 236, (y + 440) / 186)
  const tint = {
    body(x, y, fur) {
      const gold = mix(fur, [255, 250, 214], sheen(x, y) * 0.75)
      const edge = capEdge(x, y)
      const leather = mix(mix([150, 92, 52], [84, 46, 24], smooth(-680, -380, y)), [206, 150, 96], 0.6 * (1 - smooth(1.02, 1.08, edge)))
      return mix(gold, leather, smooth(0.985, 1.015, edge) * (1 - smooth(-352, -336, y)))
    },
    arm: (x, y, fur) => mix(fur, [255, 250, 214], sheen(x, y) * 0.6),
  }

  const LENSES = [[-92, -0.07], [92, 0.07]]
  function drawGoggles(ctx) {
    stroke(ctx, 'M-244,-556 C-200,-606 -150,-628 -92,-634 M244,-556 C200,-606 150,-628 92,-634', '#3d2414', 27)
    stroke(ctx, 'M-22,-634 L22,-634', '#d9a441', 17)
    LENSES.forEach(([x, turn]) => {
      ctx.save()
      ctx.translate(x, -630)
      ctx.rotate(turn)
      const lens = new Path2D()
      lens.ellipse(0, 0, 74, 52, 0, 0, TAU)
      const glass = ctx.createLinearGradient(-60, -50, 60, 50)
      glass.addColorStop(0, '#d5f3ff')
      glass.addColorStop(0.5, '#7cc7ee')
      glass.addColorStop(1, '#3a86c0')
      ctx.shadowColor = 'rgba(50,24,4,.55)'
      ctx.shadowBlur = 12
      ctx.shadowOffsetY = 5
      ctx.fillStyle = glass
      ctx.fill(lens)
      ctx.strokeStyle = '#a8741f'
      ctx.lineWidth = 19
      ctx.stroke(lens)
      ctx.shadowColor = 'transparent'
      ctx.strokeStyle = '#ffdf8a'
      ctx.lineWidth = 7
      ctx.stroke(lens)
      stroke(ctx, 'M-40,14 L-8,-30 M-18,22 L10,-20', 'rgba(255,255,255,.75)', 9)
      ctx.restore()
    })
  }

  const SCARF = 'M-272,-318 C-180,-232 180,-232 272,-318 L276,-252 C190,-160 -190,-160 -276,-252 Z'
  const TAIL = 'M96,-214 C150,-206 178,-160 172,-74 L98,-62 C100,-120 92,-160 64,-192 Z'
  const bakeScarf = () => {
    const path = new Path2D(SCARF)
    path.addPath(new Path2D(TAIL))
    return bake({ x: -280, y: -324, w: 560, h: 268 }, path, {
      shade: (x, y) => mix([255, 253, 246], [206, 200, 188], 0.5 + 0.5 * Math.sin((y - x * x * 0.0009) / 9)),
      direction: () => 0.25, length: 6, density: 0.5, width: 1.2, contrast: 0.45, seed: 151,
    })
  }

  function drawTicket(ctx) {
    ctx.rotate(0.16)
    const pass = new Path2D('M-66,-150 H66 Q78,-150 78,-138 V-66 A13,13 0 0 0 78,-40 V24 Q78,36 66,36 H-66 Q-78,36 -78,24 V-40 A13,13 0 0 0 -78,-66 V-138 Q-78,-150 -66,-150 Z')
    const foil = ctx.createLinearGradient(-80, -150, 80, 40)
    ;[[0, '#fff3b8'], [0.3, '#f3c14a'], [0.5, '#fff0a8'], [0.75, '#dd9f2a'], [1, '#f9d978']].forEach(([at, color]) => foil.addColorStop(at, color))
    ctx.save()
    ctx.shadowColor = 'rgba(90,50,0,.45)'
    ctx.shadowBlur = 13
    ctx.shadowOffsetY = 4
    ctx.fillStyle = foil
    ctx.fill(pass)
    ctx.restore()
    ctx.fillStyle = '#7a4a0a'
    ctx.textAlign = 'center'
    ctx.font = '700 50px "Avenir Next", sans-serif'
    ctx.fillText('RTW', 0, -88)
    ctx.setLineDash([2, 13])
    stroke(ctx, 'M-54,-53 L54,-53', '#7a4a0a', 6)
    ctx.setLineDash([])
    ctx.font = '700 40px "Avenir Next", sans-serif'
    ctx.fillText('90', 0, 8)
  }

  const STARS = [[-318, -690, 30, 0], [300, -760, 24, 1.6], [-250, -830, 20, 3.1], [372, -250, 22, 4.4], [-356, -260, 24, 5.3]]
  const drawStars = (ctx, _sprites, time) => STARS.forEach(([x, y, r, phase]) => {
    const size = r * (0.55 + 0.45 * Math.sin(time * 2.4 + phase))
    ctx.fillStyle = '#ffcf4a'
    ctx.fill(new Path2D(`M${x},${y - size} Q${x},${y} ${x + size},${y} Q${x},${y} ${x},${y + size} Q${x},${y} ${x - size},${y} Q${x},${y} ${x},${y - size} Z`))
  })

  const { recipes, bodyShade } = parts.create({ colors: GOLD, tint })
  const world = {
    shade: bodyShade,
    costume: {
      faceDrop: 48,
      behind: drawStars,
      onBody(ctx, sprites) { draw(ctx, sprites.goggles); draw(ctx, sprites.scarf) },
      inHand(ctx, sprites) {
        ctx.translate(-10, 10)
        ctx.scale(0.72, 0.72)
        draw(ctx, sprites.ticket)
      },
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot, brow: recipes.brow, pads: recipes.pads,
      scarf: bakeScarf,
      goggles: () => still({ x: -266, y: -700, w: 532, h: 170 }, drawGoggles),
      ticket: () => still({ x: -110, y: -176, w: 220, h: 236 }, drawTicket),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, world } }
})(window)
