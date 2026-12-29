/* Royal Guard Coco: a tall bearskin hat with a golden chain, a red tunic with brass buttons, and a small flag. */
(function (root) {
  const { parts } = root.Coco
  const { bake, still, stroke, draw, mix, smooth, TAU } = root.Coco.fur
  const RED = [214, 40, 48]
  const DEEP = [138, 16, 34]
  const NAVY = [34, 44, 84]

  const tint = {
    body(x, y, fur) {
      const line = y - x * x * 0.0005 // the tunic curves with the belly
      const cloth = mix(RED, DEEP, 0.75 * smooth(0.55, 1, Math.abs(x) / 277) + 0.25 * smooth(-200, -60, y))
      const collar = mix(cloth, NAVY, 1 - smooth(-288, -282, line))
      return mix(fur, collar, smooth(-322, -316, line))
    },
    arm: (x, y, fur) => mix(fur, mix(mix(RED, DEEP, smooth(-60, 30, y)), NAVY, smooth(-104, -110, y)), smooth(-130, -124, y)),
    foot: (x, y) => mix([66, 70, 86], [24, 26, 38], smooth(-110, -10, y)),
  }

  const HAT = 'M-246,-556 C-284,-640 -274,-800 -196,-858 C-130,-900 130,-900 196,-858 C274,-800 284,-640 246,-556 C150,-606 -150,-606 -246,-556 Z'
  const bakeHat = (run = bake) => run({ x: -284, y: -896, w: 568, h: 346 }, new Path2D(HAT), {
    shade: (x, y) => mix(mix([92, 94, 116], [40, 41, 58], smooth(-880, -700, y + Math.abs(x) * 0.25)), [18, 18, 30], 0.7 * smooth(150, 270, Math.abs(x))),
    direction: (x) => Math.PI / 2 - x * 0.004, length: 21, density: 0.34, width: 1.8, contrast: 1.7, seed: 197,
  })

  /* Links of the chain under the mouth. */
  function drawChain(ctx) {
    for (let i = 0; i <= 22; i += 1) {
      const t = i / 11 - 1
      const [x, y] = [t * 246, -296 - 262 * Math.abs(t) ** 4]
      const gold = ctx.createRadialGradient(x - 4, y - 5, 1, x, y, 15)
      gold.addColorStop(0, '#fff3b8')
      gold.addColorStop(0.5, '#f0bd3a')
      gold.addColorStop(1, '#a86f10')
      ctx.fillStyle = gold
      ctx.beginPath()
      ctx.ellipse(x, y, 15, 11, Math.atan2(-Math.sign(t) * Math.abs(t) ** 3 * 4.2, 1), 0, TAU)
      ctx.fill()
    }
  }

  function drawTunic(ctx) {
    ;[-1, 1].forEach((side) => stroke(ctx, `M${side * 30},-268 V-128`, 'rgba(255,255,255,.95)', 7))
    ctx.fillStyle = '#fbfbfd'
    ctx.fill(new Path2D('M-276,-168 C-170,-110 170,-110 276,-168 L272,-118 C160,-60 -160,-60 -272,-118 Z'))
    stroke(ctx, 'M-272,-122 C-160,-64 160,-64 272,-122', 'rgba(90,30,50,.35)', 6)
    const brass = (x, y, r) => {
      const shine = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 1, x, y, r)
      shine.addColorStop(0, '#fff6c8')
      shine.addColorStop(0.5, '#f2c144')
      shine.addColorStop(1, '#a86f10')
      ctx.fillStyle = shine
      ctx.beginPath()
      ctx.arc(x, y, r, 0, TAU)
      ctx.fill()
    }
    ;[-250, -206, -162].forEach((y) => brass(0, y, 15))
    ctx.save()
    ctx.shadowColor = 'rgba(70,20,10,.45)'
    ctx.shadowBlur = 8
    brass(0, -100, 34)
    ctx.restore()
    stroke(ctx, 'M-12,-100 H12 M0,-112 V-88', '#8f5c0c', 7)
  }

  const [FLAG_W, FLAG_H] = [176, 112]
  function drawFlag(ctx) {
    ctx.rotate(0.1)
    stroke(ctx, 'M0,92 L0,-206', '#c08a4a', 13)
    stroke(ctx, 'M-3,88 L-3,-200', '#ecc78e', 4)
    ctx.translate(4, -204)
    ctx.save()
    ctx.shadowColor = 'rgba(20,20,60,.35)'
    ctx.shadowBlur = 10
    ctx.fillStyle = '#1f3a80'
    const cloth = new Path2D(`M0,0 C50,-16 110,18 ${FLAG_W},0 V${FLAG_H} C110,${FLAG_H + 18} 50,${FLAG_H - 16} 0,${FLAG_H} Z`)
    ctx.fill(cloth)
    ctx.restore()
    ctx.save()
    ctx.clip(cloth)
    const [cx, cy] = [FLAG_W / 2, FLAG_H / 2]
    const cross = `M0,0 L${FLAG_W},${FLAG_H} M${FLAG_W},0 L0,${FLAG_H}`
    stroke(ctx, cross, '#ffffff', 24)
    stroke(ctx, cross, '#d42a36', 9)
    const plus = `M${cx},-20 V${FLAG_H + 20} M-10,${cy} H${FLAG_W + 10}`
    stroke(ctx, plus, '#ffffff', 38)
    stroke(ctx, plus, '#d42a36', 21)
    ctx.restore()
  }

  /* The hat hides Coco's leaves, so two of them grow out of the top. */
  function drawSprout(ctx, sprites) {
    ;[['leaf', -46, 0.62], ['leafLit', 34, 0.76]].forEach(([name, angle, size]) => {
      ctx.save()
      ctx.translate(0, -868)
      ctx.rotate((angle * Math.PI) / 180)
      ctx.scale(size, size)
      draw(ctx, sprites[name])
      ctx.restore()
    })
  }

  const { recipes, bodyShade } = parts.create({ colors: parts.ORANGE, tint })
  const london = {
    shade: bodyShade,
    costume: {
      faceDrop: 42,
      behind: drawSprout,
      onBody(ctx, sprites) {
        draw(ctx, sprites.tunic)
        draw(ctx, sprites.hat)
      },
      onFace(ctx, sprites) {
        ctx.save()
        ctx.translate(0, -26)
        draw(ctx, sprites.chain)
        ctx.restore()
      },
      inHand(ctx, sprites, time) {
        ctx.translate(-8, 0)
        ctx.scale(0.8, 0.8) // the flag stays on the screen
        ctx.rotate(Math.sin(time * 2.2) * 0.05)
        draw(ctx, sprites.flag)
      },
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot,
      hat: bakeHat,
      tunic: () => still({ x: -284, y: -276, w: 568, h: 220 }, drawTunic),
      chain: () => still({ x: -256, y: -580, w: 512, h: 300 }, drawChain),
      flag: () => still({ x: -30, y: -240, w: 250, h: 340 }, drawFlag),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, london } }
})(window)
