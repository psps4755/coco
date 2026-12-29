/* Astronaut Coco: a white space suit with a control panel, a round glass helmet, an air pack and a flag. */
(function (root) {
  const { parts } = root.Coco
  const { still, stroke, draw, mix, smooth, TAU } = root.Coco.fur
  const SUIT = [246, 248, 252]
  const SHADE = [158, 170, 196]
  const ORANGE = [246, 132, 48]

  const tint = {
    body(x, y, fur) {
      const line = y - x * x * 0.0005
      const quilt = smooth(4, 0, Math.abs(((line + 1000) % 58) - 29))
      const cloth = mix(mix(SUIT, SHADE, 0.75 * smooth(0.55, 1, Math.abs(x) / 277) + 0.35 * smooth(-160, -60, y)), SHADE, quilt * 0.5)
      return mix(fur, cloth, smooth(-318, -310, line))
    },
    arm(x, y, fur) {
      const cloth = mix(SUIT, SHADE, 0.6 * smooth(20, 60, Math.abs(x)) + 0.3 * smooth(-40, 40, y))
      const band = smooth(-62, -58, y) * (1 - smooth(-38, -34, y))
      return mix(mix(fur, SUIT, smooth(-128, -122, y)), mix(cloth, ORANGE, band), smooth(-128, -122, y))
    },
    foot: (x, y) => mix(mix(SUIT, SHADE, smooth(-120, -40, y)), [94, 106, 138], smooth(-34, -28, y)),
  }

  /* The glass bubble: a faint blue over the whole head, with two lights on it. */
  const [CX, CY, RX, RY] = [0, -500, 334, 296]
  const bubble = () => { const p = new Path2D(); p.ellipse(CX, CY, RX, RY, 0, 0, TAU); return p }
  function drawGlass(ctx) {
    const glass = ctx.createRadialGradient(-60, -580, 120, 0, -500, 336)
    glass.addColorStop(0, 'rgba(200,232,255,.04)')
    glass.addColorStop(0.7, 'rgba(170,214,250,.16)')
    glass.addColorStop(1, 'rgba(110,160,220,.5)')
    ctx.fillStyle = glass
    ctx.fill(bubble())
    ctx.strokeStyle = 'rgba(120,160,214,.85)'
    ctx.lineWidth = 9
    ctx.stroke(bubble())
    stroke(ctx, 'M-262,-600 C-228,-690 -150,-746 -66,-762', 'rgba(255,255,255,.92)', 24)
    stroke(ctx, 'M-282,-532 L-279,-552', 'rgba(255,255,255,.92)', 22)
    stroke(ctx, 'M282,-420 C268,-364 240,-322 206,-292', 'rgba(255,255,255,.6)', 14)
  }

  function drawRing(ctx) {
    const metal = ctx.createLinearGradient(-280, 0, 280, 0)
    ;[[0, '#8b9ac0'], [0.3, '#ffffff'], [0.6, '#c3cde4'], [1, '#7685ad']].forEach(([at, c]) => metal.addColorStop(at, c))
    ctx.save()
    ctx.shadowColor = 'rgba(30,40,80,.45)'
    ctx.shadowBlur = 12
    ctx.shadowOffsetY = 5
    ctx.fillStyle = metal
    ctx.fill(new Path2D('M-284,-300 C-180,-216 180,-216 284,-300 L286,-252 C180,-166 -180,-166 -286,-252 Z'))
    ctx.restore()
    stroke(ctx, 'M-276,-280 C-180,-198 180,-198 276,-280', 'rgba(246,132,48,.95)', 10)
  }

  function drawPanel(ctx) {
    ctx.save()
    ctx.shadowColor = 'rgba(30,40,80,.4)'
    ctx.shadowBlur = 9
    ctx.fillStyle = '#dfe6f3'
    ctx.fill(new Path2D('M-84,-176 H84 Q96,-176 96,-164 V-88 Q96,-76 84,-76 H-84 Q-96,-76 -96,-88 V-164 Q-96,-176 -84,-176 Z'))
    ctx.restore()
    ctx.fillStyle = '#1c2a54'
    ctx.fillRect(-80, -160, 82, 66)
    ctx.fillStyle = '#7cf0c4'
    ctx.textAlign = 'center'
    ctx.font = '700 52px "Avenir Next", sans-serif'
    ctx.fillText('10', -39, -108)
    ;[[30, -146, '#f0524a'], [66, -146, '#ffc53d'], [30, -108, '#3cb487'], [66, -108, '#4a8df0']].forEach(([x, y, color]) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, 14, 0, TAU)
      ctx.fill()
      stroke(ctx, `M${x - 6},${y - 5} Q${x - 2},${y - 9} ${x + 3},${y - 8}`, 'rgba(255,255,255,.8)', 4)
    })
  }

  function drawPack(ctx) {
    const metal = ctx.createLinearGradient(-300, 0, 300, 0)
    metal.addColorStop(0, '#8b9ac0')
    metal.addColorStop(0.5, '#e8edf8')
    metal.addColorStop(1, '#7685ad')
    ctx.fillStyle = metal
    ctx.fill(new Path2D('M-268,-420 H268 Q318,-420 318,-370 V-150 Q318,-100 268,-100 H-268 Q-318,-100 -318,-150 V-370 Q-318,-420 -268,-420 Z'))
  }

  function drawFlag(ctx) {
    ctx.rotate(0.1)
    stroke(ctx, 'M0,92 L0,-214', '#7685ad', 13)
    stroke(ctx, 'M-3,88 L-3,-208', '#f3f6fc', 4)
    const cloth = ctx.createLinearGradient(0, -210, 170, -110)
    cloth.addColorStop(0, '#ff9a4a')
    cloth.addColorStop(1, '#e2571e')
    ctx.save()
    ctx.shadowColor = 'rgba(80,30,10,.35)'
    ctx.shadowBlur = 10
    ctx.fillStyle = cloth
    ctx.fill(new Path2D('M4,-212 C60,-230 110,-196 172,-212 V-104 C110,-88 60,-122 4,-104 Z'))
    ctx.restore()
    // A sprouting seed: Coco's own mark.
    ctx.fillStyle = '#fff7e4'
    ctx.beginPath()
    ctx.ellipse(88, -142, 25, 22, 0, 0, TAU)
    ctx.fill()
    ctx.fill(new Path2D('M88,-160 C70,-168 60,-182 62,-198 C80,-196 88,-182 88,-166 C90,-184 100,-196 116,-196 C116,-180 106,-166 88,-160 Z'))
  }

  const TWINKLES = [[-352, -720, 19, 0], [348, -820, 15, 2], [-330, -240, 11, 4], [372, -260, 13, 1]]
  const drawStars = (ctx, _sprites, time) => TWINKLES.forEach(([x, y, size, at]) => {
    const r = size * (0.8 + 0.3 * Math.sin(time * 2.2 + at))
    ctx.fillStyle = '#f6c23a'
    ctx.fill(new Path2D(`M${x},${y - r} Q${x},${y} ${x + r},${y} Q${x},${y} ${x},${y + r} Q${x},${y} ${x - r},${y} Q${x},${y} ${x},${y - r} Z`))
  })

  const { recipes, bodyShade } = parts.create({ colors: parts.ORANGE, tint })
  const moon = {
    shade: bodyShade,
    costume: {
      faceDrop: 6,
      backdrop(ctx, sprites, time) {
        drawStars(ctx, sprites, time)
        draw(ctx, sprites.pack)
      },
      onBody(ctx, sprites) {
        draw(ctx, sprites.ring)
        draw(ctx, sprites.panel)
      },
      onFace: (ctx, sprites) => draw(ctx, sprites.glass),
      inHand(ctx, sprites) {
        ctx.translate(-8, 0)
        ctx.scale(0.8, 0.8) // the flag stays on the screen
        draw(ctx, sprites.flag)
      },
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot,
      glass: () => still({ x: -342, y: -804, w: 684, h: 608 }, drawGlass),
      ring: () => still({ x: -290, y: -306, w: 580, h: 134 }, drawRing),
      panel: () => still({ x: -100, y: -180, w: 200, h: 110 }, drawPanel),
      pack: () => still({ x: -322, y: -424, w: 644, h: 328 }, drawPack),
      flag: () => still({ x: -30, y: -250, w: 250, h: 350 }, drawFlag),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, moon } }
})(window)
