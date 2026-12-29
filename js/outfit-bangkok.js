/* Mango Coco: ripe yellow fur with a red blush, a jasmine garland and a freshly cut mango. */
(function (root) {
  const { parts } = root.Coco
  const { still, stroke, draw, mix, clamp, TAU } = root.Coco.fur

  const MANGO = {
    sky: [255, 236, 120], face: [255, 214, 58], chin: [255, 196, 40], belly: [246, 164, 24], edge: [255, 200, 60],
    limb: [255, 206, 62], limbDark: [238, 150, 26], brow: [[122, 74, 14], [84, 46, 8]], pad: [246, 146, 52],
  }
  const tint = {
    body(x, y, fur) {
      const blush = clamp(1.25 - Math.hypot((x - 250) / 250, (y + 560) / 260))
      const green = clamp(1.05 - Math.hypot((x + 250) / 210, (y + 130) / 190))
      return mix(mix(fur, [244, 92, 48], blush * 0.85), [150, 186, 60], green * 0.75)
    },
  }

  function drawBloom(ctx, { x, y, r, petals, color, edge, heart }) {
    ctx.save()
    ctx.translate(x, y)
    ctx.shadowColor = 'rgba(120,60,0,.35)'
    ctx.shadowBlur = 8
    for (let ring = 0; ring < 2; ring += 1) {
      for (let i = 0; i < petals; i += 1) {
        ctx.save()
        ctx.rotate(((i + ring * 0.5) / petals) * TAU)
        const shade = ctx.createLinearGradient(0, 0, 0, -r)
        shade.addColorStop(0, edge)
        shade.addColorStop(1, color)
        ctx.fillStyle = shade
        ctx.beginPath()
        ctx.ellipse(0, -r * (0.56 - ring * 0.2), r * (1.9 / petals), r * (0.46 - ring * 0.1), 0, 0, TAU)
        ctx.fill()
        ctx.restore()
      }
    }
    ctx.shadowColor = 'transparent'
    ctx.fillStyle = heart
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.2, 0, TAU)
    ctx.fill()
    ctx.restore()
  }

  const jasmine = (x, y, r) => ({ x, y, r, petals: 6, color: '#ffffff', edge: '#e8ecd2', heart: '#f4d35e' })
  const marigold = (x, y, r) => ({ x, y, r, petals: 12, color: '#ffa51f', edge: '#e2600c', heart: '#d9480f' })
  const rose = (x, y, r) => ({ x, y, r, petals: 8, color: '#f0386b', edge: '#a80f3c', heart: '#7d0a2c' })

  /* A phuang malai: jasmine all round, marigolds between, and a tassel in the middle. */
  function drawGarland(ctx) {
    const at = (t) => [lerpX(t), -322 + Math.sin(t * Math.PI) * 112]
    const lerpX = (t) => -270 + 540 * t
    for (let i = 0; i <= 18; i += 1) drawBloom(ctx, i % 3 === 0 ? marigold(...at(i / 18), 37) : jasmine(...at(i / 18), 29))
    ;[[-26, 62], [0, 78], [26, 62]].forEach(([x, length]) => {
      for (let d = 0; d < length; d += 18) drawBloom(ctx, jasmine(x, -152 + d, 14))
      drawBloom(ctx, rose(x, -152 + length + 8, 17))
    })
    drawBloom(ctx, rose(0, -196, 48))
  }

  /* Half a mango turned inside out, so its cubes fan open over the skin. */
  const CUBES = [
    { y: -124, size: 33, xs: [-28, 8, 42], lift: 10 },
    { y: -88, size: 37, xs: [-62, -22, 18, 58], lift: 12 },
    { y: -48, size: 38, xs: [-74, -32, 10, 52, 86], lift: 12 },
  ]
  function drawCube(ctx, x, y, size) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(x * 0.006)
    const flesh = ctx.createLinearGradient(0, -size * 0.6, 0, size * 0.6)
    flesh.addColorStop(0, '#fff08a')
    flesh.addColorStop(0.5, '#ffc933')
    flesh.addColorStop(1, '#f08a12')
    const r = size / 2
    ctx.shadowColor = 'rgba(150,70,0,.55)'
    ctx.shadowBlur = 7
    ctx.shadowOffsetY = 3
    ctx.fillStyle = flesh
    ctx.fill(new Path2D(`M${-r + 9},${-r} H${r - 9} Q${r},${-r} ${r},${-r + 9} V${r} H${-r} V${-r + 9} Q${-r},${-r} ${-r + 9},${-r} Z`))
    ctx.shadowColor = 'transparent'
    stroke(ctx, `M${-r + 10},${-r + 8} H${r - 14}`, 'rgba(255,255,255,.75)', 5)
    ctx.restore()
  }

  function drawMango(ctx) {
    CUBES.forEach(({ y, size, xs, lift }) => xs.forEach((x) => drawCube(ctx, x - 6, y + ((x - 6) / 80) ** 2 * lift, size)))
    const skin = ctx.createLinearGradient(-100, -30, 100, 40)
    skin.addColorStop(0, '#8fbf3a')
    skin.addColorStop(0.45, '#f7a13a')
    skin.addColorStop(1, '#e8482f')
    ctx.save()
    ctx.shadowColor = 'rgba(120,50,0,.45)'
    ctx.shadowBlur = 12
    ctx.shadowOffsetY = 4
    ctx.fillStyle = skin
    ctx.fill(new Path2D('M-112,-36 C-60,-14 60,-14 112,-36 C116,18 64,58 4,58 C-60,58 -114,18 -112,-36 Z'))
    ctx.restore()
    stroke(ctx, 'M-88,2 C-66,30 -36,42 -8,44', 'rgba(255,255,255,.4)', 8)
  }

  const { recipes, bodyShade } = parts.create({ colors: MANGO, tint })
  const bangkok = {
    shade: bodyShade,
    costume: {
      onBody: (ctx, sprites) => draw(ctx, sprites.garland),
      inHand(ctx, sprites) {
        ctx.translate(-14, 0)
        ctx.scale(0.66, 0.66)
        draw(ctx, sprites.mango)
      },
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot, brow: recipes.brow, pads: recipes.pads,
      garland: () => still({ x: -312, y: -364, w: 624, h: 310 }, drawGarland),
      mango: () => still({ x: -120, y: -150, w: 240, h: 220 }, drawMango),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, bangkok } }
})(window)
