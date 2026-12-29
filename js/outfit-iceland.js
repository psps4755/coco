/* Aurora Coco: night-blue fur with northern lights running through it, stars, white earmuffs and a glowing lantern. */
(function (root) {
  const { parts } = root.Coco
  const { bake, still, stroke, draw, mix, smooth, random, TAU } = root.Coco.fur

  const NIGHT = {
    sky: [96, 124, 196], face: [72, 98, 170], chin: [60, 86, 156], belly: [34, 48, 110], edge: [52, 74, 146],
    limb: [66, 92, 164], limbDark: [34, 48, 110], brow: [[196, 246, 228], [130, 214, 200]], pad: [126, 220, 196],
  }
  const LIGHTS = [[-268, 62, [110, 250, 184]], [-196, 50, [86, 214, 226]], [-128, 54, [188, 128, 246]]]

  /* Bands of light that wave across the belly, bright at the bottom edge and fading upwards. */
  function lights(x, y, fur) {
    return LIGHTS.reduce((color, [level, height, light], i) => {
      const edge = level + Math.sin(x / 58 + i * 1.7) * 22 + Math.sin(x / 23 + i) * 6
      const up = (edge - y) / height
      const glow = up < 0 ? smooth(-0.16, 0, up) : 1 - smooth(0, 1, up)
      const ray = 0.78 + 0.22 * Math.sin(x / 7 + Math.sin(x / 31) * 3)
      return mix(color, light, glow * ray * 0.92)
    }, fur)
  }
  const tint = {
    body: lights,
    arm: (x, y, fur) => mix(fur, [110, 250, 184], 0.75 * smooth(26, 0, Math.abs(y + 62 + Math.sin(x / 14) * 9))),
    foot: (x, y) => mix([92, 214, 206], [40, 92, 150], smooth(-110, 0, y)),
  }

  const STARS = (() => {
    const roll = random(203)
    return Array.from({ length: 26 }, () => [(roll() - 0.5) * 400, -650 + roll() * 120, 3 + roll() * 4]).filter(([x, y]) => Math.hypot(x / 215, (y + 480) / 96) > 1)
  })()
  const sparkle = (ctx, x, y, r, color) => {
    ctx.fillStyle = color
    ctx.fill(new Path2D(`M${x},${y - r} Q${x + r * 0.16},${y - r * 0.16} ${x + r},${y} Q${x + r * 0.16},${y + r * 0.16} ${x},${y + r} Q${x - r * 0.16},${y + r * 0.16} ${x - r},${y} Q${x - r * 0.16},${y - r * 0.16} ${x},${y - r} Z`))
  }
  const drawStars = (ctx) => STARS.forEach(([x, y, r]) => sparkle(ctx, x, y, r * 2, 'rgba(255,255,255,.92)'))

  /* A curtain of light behind Coco; it sways, so it is drawn live. */
  const CURTAINS = [[-1, '110,250,184', 0], [1, '170,130,250', 1.9]]
  function drawCurtains(ctx, _sprites, time) {
    CURTAINS.forEach(([side, color, shift]) => {
      for (let i = 0; i < 13; i += 1) {
        const sway = Math.sin(time * 0.9 + i * 0.55 + shift) * 14
        const x = side * (196 + i * 15)
        const foot = -430 - Math.sin(i * 0.5 + time * 0.7 + shift) * 34 - i * 5
        const top = foot - 330 + i * 13
        const light = ctx.createLinearGradient(0, top, 0, foot)
        light.addColorStop(0, `rgba(${color},0)`)
        light.addColorStop(0.85, `rgba(${color},.42)`)
        light.addColorStop(1, `rgba(${color},0)`)
        ctx.fillStyle = light
        ctx.beginPath()
        ctx.moveTo(x - 10, foot)
        ctx.lineTo(x + 12, foot - 5)
        ctx.lineTo(x + 14 + sway, top)
        ctx.lineTo(x - 8 + sway, top)
        ctx.fill()
      }
    })
    ;[[-330, -840, 17, 0], [330, -880, 14, 2], [-250, -930, 10, 4], [250, -800, 9, 1]].forEach(([x, y, r, at]) =>
      sparkle(ctx, x, y, r * (0.8 + 0.3 * Math.sin(time * 2.4 + at)), '#ffd86a'))
  }

  const bakeMuff = () => {
    const ball = new Path2D()
    ball.ellipse(0, 0, 58, 72, 0, 0, TAU)
    return bake({ x: -60, y: -74, w: 120, h: 148 }, ball, {
      shade: (x, y) => mix([255, 255, 255], [184, 204, 234], smooth(14, 84, Math.hypot(x + 18, y + 26))),
      direction: (x, y) => Math.atan2(y, x), length: 16, density: 0.5, width: 1.6, contrast: 0.7, seed: 207,
    })
  }
  function drawMuffs(ctx, sprites) {
    stroke(ctx, 'M-252,-520 C-250,-690 -140,-742 0,-742 C140,-742 250,-690 252,-520', '#dfe9fb', 26)
    stroke(ctx, 'M-246,-540 C-240,-684 -136,-734 -10,-736', 'rgba(255,255,255,.95)', 8)
    ;[-1, 1].forEach((side) => {
      ctx.save()
      ctx.translate(side * 256, -500)
      ctx.rotate(side * -0.08)
      draw(ctx, sprites.muff)
      ctx.restore()
    })
  }

  function drawLantern(ctx) {
    const glow = ctx.createRadialGradient(0, -8, 6, 0, -8, 128)
    glow.addColorStop(0, 'rgba(255,226,130,.85)')
    glow.addColorStop(1, 'rgba(255,206,90,0)')
    ctx.fillStyle = glow
    ctx.fillRect(-130, -138, 260, 260)
    stroke(ctx, 'M-32,-74 C-30,-128 30,-128 32,-74', '#8a5a2a', 9)
    const glass = ctx.createLinearGradient(0, -60, 0, 50)
    glass.addColorStop(0, '#fff7cf')
    glass.addColorStop(1, '#ffc24a')
    ctx.fillStyle = glass
    ctx.fill(new Path2D('M-40,-54 H40 L46,46 H-46 Z'))
    ctx.fillStyle = '#ff8f2a'
    ctx.fill(new Path2D('M0,-30 C20,-4 24,14 14,30 C6,40 -6,40 -14,30 C-24,14 -14,0 0,-30 Z'))
    ctx.fillStyle = '#fff4c0'
    ctx.fill(new Path2D('M0,2 C10,14 10,26 0,34 C-10,26 -10,14 0,2 Z'))
    stroke(ctx, 'M-40,-54 L-46,46 M40,-54 L46,46 M0,-54 V-40', '#7a4a1c', 9)
    ctx.fillStyle = '#9a6430'
    ctx.fill(new Path2D('M-52,-52 L-30,-78 H30 L52,-52 Z'))
    ctx.fill(new Path2D('M-54,44 H54 V64 H-54 Z'))
  }

  const { recipes, bodyShade } = parts.create({ colors: NIGHT, tint })
  const iceland = {
    shade: bodyShade,
    costume: {
      faceDrop: 10,
      backdrop: drawCurtains,
      onBody(ctx, sprites) {
        draw(ctx, sprites.stars)
        drawMuffs(ctx, sprites)
      },
      inHand(ctx, sprites, time) {
        ctx.translate(40, 2)
        ctx.rotate(Math.sin(time * 1.8) * 0.06)
        draw(ctx, sprites.lantern)
      },
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot, brow: recipes.brow, pads: recipes.pads,
      muff: bakeMuff,
      stars: () => still({ x: -230, y: -660, w: 460, h: 370 }, drawStars),
      lantern: () => still({ x: -134, y: -142, w: 268, h: 268 }, drawLantern),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, iceland } }
})(window)
