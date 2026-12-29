/* Surfer Coco: an aloha shirt, sunglasses pushed up, a hibiscus, a coconut drink and a surfboard on the back. */
(function (root) {
  const { parts } = root.Coco
  const { still, stroke, draw, mix, smooth, TAU } = root.Coco.fur
  const SHIRT = [36, 150, 168]
  const DEEP = [18, 96, 126]
  const FLOWERS = [[-196, -222, 40], [-112, -122, 34], [-222, -122, 26], [196, -214, 38], [118, -128, 36], [226, -128, 26], [-104, -236, 20], [104, -240, 20]]

  /* How far (x, y) is into a five-petalled flower: 1 petal, 0 outside, 2 heart. */
  function bloom(x, y, flowers) {
    return flowers.reduce((found, [cx, cy, r]) => {
      const d = Math.hypot(x - cx, y - cy)
      if (d < r * 0.24) return 2
      const petal = r * (0.7 + 0.3 * Math.cos(5 * Math.atan2(y - cy, x - cx)))
      return d < petal ? 1 : found
    }, 0)
  }
  const print = (x, y, cloth, flowers) => [cloth, [255, 246, 232], [255, 190, 60]][bloom(x, y, flowers)]
  const tint = {
    /* The shirt hangs open over the belly. */
    body(x, y, fur) {
      const line = y - x * x * 0.0005
      const opening = 34 + smooth(-300, -60, y) * 52
      const cloth = mix(SHIRT, DEEP, 0.8 * smooth(0.6, 1, Math.abs(x) / 277))
      const worn = smooth(-312, -306, line) * (1 - smooth(-84, -78, line)) * smooth(opening, opening + 5, Math.abs(x))
      const hem = 1 - smooth(opening + 9, opening + 14, Math.abs(x))
      return mix(fur, mix(print(x, y, cloth, FLOWERS), [255, 246, 232], hem), worn)
    },
    arm: (x, y, fur) => mix(fur, print(x, y, SHIRT, [[-18, -66, 34], [30, -20, 28]]), smooth(-112, -106, y)),
  }

  const BOARD = 'M0,-968 C70,-930 104,-760 104,-560 C104,-330 80,-120 0,-56 C-80,-120 -104,-330 -104,-560 C-104,-760 -70,-930 0,-968 Z'
  function drawBoard(ctx) {
    const board = new Path2D(BOARD)
    ctx.save()
    ctx.shadowColor = 'rgba(80,40,10,.42)'
    ctx.shadowBlur = 18
    ctx.shadowOffsetY = 6
    ctx.fillStyle = '#ffd34f'
    ctx.fill(board)
    ctx.restore()
    ctx.save()
    ctx.clip(board)
    ;[[-880, '#ff7a59', 70], [-800, '#fff6e0', 26], [-764, '#22a7b4', 34], [-250, '#22a7b4', 34], [-214, '#fff6e0', 26], [-150, '#ff7a59', 90]].forEach(([y, color, w]) => stroke(ctx, `M-140,${y + 26} Q0,${y - 34} 140,${y + 26}`, color, w))
    const shine = ctx.createLinearGradient(-104, 0, 104, 0)
    shine.addColorStop(0, 'rgba(255,255,255,.55)')
    shine.addColorStop(0.35, 'rgba(255,255,255,0)')
    shine.addColorStop(1, 'rgba(120,50,0,.3)')
    ctx.fillStyle = shine
    ctx.fill(board)
    ctx.restore()
    stroke(ctx, 'M0,-950 V-70', 'rgba(140,80,20,.55)', 5)
  }

  function drawGlasses(ctx) {
    const lens = (side) => new Path2D(`M${side * 18},-664 C${side * 60},-690 ${side * 150},-686 ${side * 186},-650 C${side * 190},-596 ${side * 150},-566 ${side * 104},-568 C${side * 52},-570 ${side * 22},-606 ${side * 18},-664 Z`)
    ;[-1, 1].forEach((side) => {
      stroke(ctx, `M${side * 180},-650 Q${side * 226},-630 ${side * 244},-572`, '#e0436a', 17)
      const tone = ctx.createLinearGradient(0, -690, 0, -566)
      tone.addColorStop(0, '#5b2a86')
      tone.addColorStop(0.6, '#e2567c')
      tone.addColorStop(1, '#ffb45e')
      ctx.save()
      ctx.shadowColor = 'rgba(90,40,4,.5)'
      ctx.shadowBlur = 12
      ctx.shadowOffsetY = 6
      ctx.fillStyle = tone
      ctx.fill(lens(side))
      ctx.restore()
      ctx.strokeStyle = '#ff5f86'
      ctx.lineWidth = 15
      ctx.stroke(lens(side))
      stroke(ctx, `M${side * 104 - 34},-604 L${side * 104 + 4},-662`, 'rgba(255,255,255,.6)', 13)
    })
    stroke(ctx, 'M-18,-654 Q0,-668 18,-654', '#ff5f86', 15)
  }

  function drawHibiscus(ctx) {
    for (let i = 0; i < 5; i += 1) {
      ctx.save()
      ctx.rotate((i * TAU) / 5)
      const petal = ctx.createLinearGradient(0, 0, 0, -84)
      petal.addColorStop(0, '#c21f4e')
      petal.addColorStop(1, '#ff7f9f')
      ctx.shadowColor = 'rgba(110,10,40,.4)'
      ctx.shadowBlur = 7
      ctx.fillStyle = petal
      ctx.fill(new Path2D('M0,0 C-44,-22 -52,-70 -22,-84 C-10,-90 -4,-80 0,-80 C4,-80 10,-90 22,-84 C52,-70 44,-22 0,0 Z'))
      ctx.restore()
    }
    stroke(ctx, 'M0,0 Q16,-22 40,-36', '#ffe07a', 8)
    ;[[40, -36], [30, -42], [44, -26]].forEach(([x, y]) => { ctx.fillStyle = '#ffb52e'; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill() })
  }

  function drawCoconut(ctx) {
    stroke(ctx, 'M10,-40 L38,-150 L74,-164', '#ff5f86', 13)
    stroke(ctx, 'M8,-44 L35,-148', 'rgba(255,255,255,.75)', 4)
    const shell = ctx.createRadialGradient(-24, -14, 6, 0, 6, 84)
    shell.addColorStop(0, '#a8743f')
    shell.addColorStop(1, '#5a3417')
    ctx.save()
    ctx.shadowColor = 'rgba(60,30,4,.45)'
    ctx.shadowBlur = 12
    ctx.fillStyle = shell
    ctx.fill(new Path2D('M-76,-34 C-82,40 -44,78 0,78 C44,78 82,40 76,-34 Z'))
    ctx.restore()
    ;[-46, -16, 18, 48].forEach((x) => stroke(ctx, `M${x},-16 Q${x * 1.08},22 ${x * 0.7},56`, 'rgba(255,220,170,.28)', 5))
    ctx.fillStyle = '#fffaf0'
    ctx.beginPath()
    ctx.ellipse(0, -34, 76, 24, 0, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#d5ecea'
    ctx.beginPath()
    ctx.ellipse(0, -32, 59, 15, 0, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#ffb52e'
    ctx.fill(new Path2D('M-70,-40 A40,40 0 0 1 0,-62 L-32,-28 Z'))
    stroke(ctx, 'M-70,-40 A40,40 0 0 1 0,-62', '#f28a1c', 9)
  }

  const { recipes, bodyShade } = parts.create({ colors: parts.ORANGE, tint })
  const hawaii = {
    shade: bodyShade,
    costume: {
      faceDrop: 34,
      backdrop(ctx, sprites) {
        ctx.save()
        ctx.translate(-190, 24)
        ctx.rotate(-0.07)
        draw(ctx, sprites.board)
        ctx.restore()
      },
      onBody(ctx, sprites) {
        draw(ctx, sprites.glasses)
        ctx.save()
        ctx.translate(206, -592)
        ctx.scale(0.86, 0.86)
        draw(ctx, sprites.hibiscus)
        ctx.restore()
      },
      inHand(ctx, sprites) {
        ctx.translate(10, 4)
        ctx.scale(0.92, 0.92)
        draw(ctx, sprites.coconut)
      },
    },
    recipes: {
      body: recipes.body, arm: recipes.arm,
      board: () => still({ x: -112, y: -976, w: 224, h: 928 }, drawBoard),
      glasses: () => still({ x: -262, y: -704, w: 524, h: 150 }, drawGlasses),
      hibiscus: () => still({ x: -96, y: -96, w: 192, h: 192 }, drawHibiscus),
      coconut: () => still({ x: -90, y: -180, w: 180, h: 270 }, drawCoconut),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, hawaii } }
})(window)
