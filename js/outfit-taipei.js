/* Bubble tea Coco: milk tea fur with brown-sugar stripes, pearls at the bottom, a dome lid and a fat straw. */
(function (root) {
  const { parts } = root.Coco
  const { still, stroke, draw, random, mix, smooth, TAU } = root.Coco.fur

  const TEA = {
    sky: [255, 246, 228], face: [246, 222, 186], chin: [236, 204, 162], belly: [206, 156, 108], edge: [226, 184, 140],
    limb: [234, 200, 158], limbDark: [182, 130, 84], brow: [[104, 60, 30], [66, 34, 14]], pad: [206, 142, 98],
  }
  const tint = {
    /* Brown sugar runs down the inside of the cup in uneven streaks. */
    body(x, y, fur) {
      const side = smooth(0.52, 0.92, Math.abs(x) / 277)
      const streak = smooth(0.1, 0.75, Math.sin(x / 17 + Math.sin(y / 74) * 1.5) + Math.sin(x / 8 + y / 130) * 0.4)
      return mix(fur, [118, 60, 24], streak * (0.35 + side * 0.55) * smooth(-420, -300, y - x * x * 0.0012))
    },
  }

  const PEARLS = (() => {
    const next = random(43)
    return Array.from({ length: 34 }, (_, i) => {
      const row = Math.floor(i / 9)
      const half = [206, 216, 212, 190][row]
      const t = (i % 9) / 8 - 0.5
      return { x: t * 2 * half + (row % 2 ? 22 : 0) + (next() - 0.5) * 12, y: -100 - row * 40 + Math.abs(t) * -44 + (next() - 0.5) * 10, r: 24 + next() * 5 }
    })
  })()
  function drawPearls(ctx) {
    PEARLS.filter(({ x }) => Math.abs(x) < 226).forEach(({ x, y, r }) => {
      const ball = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 1, x, y, r)
      ball.addColorStop(0, '#8a5a40')
      ball.addColorStop(0.45, '#3a1d12')
      ball.addColorStop(1, '#1c0c08')
      ctx.save()
      ctx.shadowColor = 'rgba(50,20,4,.5)'
      ctx.shadowBlur = 6
      ctx.fillStyle = ball
      ctx.beginPath()
      ctx.arc(x, y, r, 0, TAU)
      ctx.fill()
      ctx.restore()
      ctx.fillStyle = 'rgba(255,255,255,.72)'
      ctx.beginPath()
      ctx.ellipse(x - r * 0.34, y - r * 0.42, r * 0.2, r * 0.13, -0.6, 0, TAU)
      ctx.fill()
    })
  }

  /* Clear plastic: a dome over the head and the rim it snaps onto. */
  const DOME = 'M-292,-552 C-292,-712 -168,-812 0,-812 C168,-812 292,-712 292,-552 C190,-520 -190,-520 -292,-552 Z'
  function drawDome(ctx) {
    const dome = new Path2D(DOME)
    const clear = ctx.createLinearGradient(-280, -800, 280, -540)
    clear.addColorStop(0, 'rgba(226,246,255,.5)')
    clear.addColorStop(0.45, 'rgba(226,246,255,.1)')
    clear.addColorStop(1, 'rgba(180,220,240,.4)')
    ctx.fillStyle = clear
    ctx.fill(dome)
    stroke(ctx, 'M-290,-556 C-290,-712 -168,-810 0,-810 C168,-810 290,-712 290,-556', 'rgba(146,186,206,.75)', 7)
    stroke(ctx, 'M-244,-620 C-222,-706 -160,-762 -84,-780', 'rgba(255,255,255,.95)', 17)
    stroke(ctx, 'M-54,-787 L-34,-789', 'rgba(255,255,255,.95)', 15)
    stroke(ctx, 'M246,-600 C238,-650 218,-690 190,-716', 'rgba(255,255,255,.6)', 9)
  }

  function drawRim(ctx) {
    const rim = 'M-300,-556 C-200,-520 200,-520 300,-556'
    ctx.save()
    ctx.shadowColor = 'rgba(60,40,20,.4)'
    ctx.shadowBlur = 12
    ctx.shadowOffsetY = 7
    stroke(ctx, rim, '#9cc4d6', 32)
    ctx.restore()
    stroke(ctx, rim, '#dff2fa', 23)
    stroke(ctx, 'M-296,-563 C-200,-528 200,-528 296,-563', '#ffffff', 7)
  }

  function drawStraw(ctx) {
    ctx.save()
    ctx.translate(112, -748)
    ctx.rotate(0.2)
    const tube = ctx.createLinearGradient(-30, 0, 30, 0)
    ;[[0, '#e0486c'], [0.35, '#ff93aa'], [0.6, '#f4668a'], [1, '#b92c52']].forEach(([at, color]) => tube.addColorStop(at, color))
    ctx.fillStyle = tube
    ctx.fill(new Path2D('M-30,-186 L30,-186 L30,110 L-30,110 Z'))
    ctx.fillStyle = '#8e1c3c'
    ctx.beginPath()
    ctx.ellipse(0, -186, 30, 11, 0, 0, TAU)
    ctx.fill()
    ;[-136, -76, -16, 44].forEach((y) => stroke(ctx, `M-28,${y + 15} L28,${y - 15}`, 'rgba(255,255,255,.6)', 13))
    ctx.restore()
  }

  /* A round paper label, as on every take-away cup. */
  function drawLabel(ctx) {
    ctx.save()
    ctx.translate(0, -272)
    ctx.shadowColor = 'rgba(60,30,6,.35)'
    ctx.shadowBlur = 9
    ctx.fillStyle = '#fffaf0'
    ctx.beginPath()
    ctx.ellipse(0, 0, 66, 44, 0, 0, TAU)
    ctx.fill()
    ctx.shadowColor = 'transparent'
    ctx.strokeStyle = '#2f8069'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.ellipse(0, 0, 57, 35, 0, 0, TAU)
    ctx.stroke()
    ctx.fillStyle = '#2f8069'
    ctx.textAlign = 'center'
    ctx.font = '700 46px "Avenir Next", sans-serif'
    ctx.fillText('10', 0, 16)
    ctx.restore()
  }

  /* A pineapple cake with one bite taken. */
  function drawCake(ctx) {
    ctx.rotate(-0.12)
    ctx.save()
    ctx.shadowColor = 'rgba(100,54,4,.5)'
    ctx.shadowBlur = 11
    ctx.shadowOffsetY = 4
    const crust = ctx.createLinearGradient(0, -110, 0, 10)
    crust.addColorStop(0, '#ffe3a0')
    crust.addColorStop(1, '#dd9c3e')
    ctx.fillStyle = crust
    ctx.fill(new Path2D('M-74,-104 H34 C30,-88 46,-82 56,-84 C52,-66 66,-58 76,-62 V-2 Q76,12 62,12 H-74 Q-88,12 -88,-2 V-90 Q-88,-104 -74,-104 Z'))
    ctx.restore()
    ctx.fillStyle = '#f0a51c'
    ctx.fill(new Path2D('M20,-62 C36,-70 56,-52 64,-44 V-20 C40,-14 18,-24 20,-62 Z'))
    stroke(ctx, 'M-66,-88 H6', 'rgba(255,255,255,.6)', 7)
    stroke(ctx, 'M-60,-52 H-6 M-60,-26 H-14', 'rgba(170,104,24,.45)', 6)
  }

  const { recipes, bodyShade } = parts.create({ colors: TEA, tint })
  const taipei = {
    shade: bodyShade,
    costume: {
      faceDrop: 44,
      behind: (ctx, sprites) => draw(ctx, sprites.straw),
      onBody(ctx, sprites) { draw(ctx, sprites.pearls); draw(ctx, sprites.dome); draw(ctx, sprites.rim) },
      inHand(ctx, sprites) {
        ctx.translate(16, 34)
        ctx.scale(0.88, 0.88)
        draw(ctx, sprites.cake)
      },
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot, brow: recipes.brow, pads: recipes.pads,
      pearls: () => still({ x: -260, y: -330, w: 520, h: 270 }, (ctx) => { drawPearls(ctx); drawLabel(ctx) }),
      dome: () => still({ x: -304, y: -824, w: 608, h: 300 }, drawDome),
      rim: () => still({ x: -320, y: -584, w: 640, h: 80 }, drawRim),
      straw: () => still({ x: 40, y: -960, w: 190, h: 350 }, drawStraw),
      cake: () => still({ x: -110, y: -130, w: 220, h: 170 }, drawCake),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, taipei } }
})(window)
