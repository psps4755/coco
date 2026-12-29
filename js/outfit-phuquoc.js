/* Snorkelling Coco: a yellow mask pushed up, a snorkel, a striped swim ring, flippers and a shell with a pearl. */
(function (root) {
  const { parts } = root.Coco
  const { still, stroke, draw, mix, smooth, TAU } = root.Coco.fur

  const tint = {
    foot: (x, y) => mix([255, 222, 76], [240, 168, 22], smooth(-110, 0, y)),
  }

  const MASK = 'M-196,-640 C-196,-700 -132,-716 0,-716 C132,-716 196,-700 196,-640 C196,-584 150,-566 92,-566 C54,-566 38,-588 0,-588 C-38,-588 -54,-566 -92,-566 C-150,-566 -196,-584 -196,-640 Z'
  function drawMask(ctx) {
    const mask = new Path2D(MASK)
    ;[-1, 1].forEach((side) => stroke(ctx, `M${side * 184},-636 Q${side * 232},-620 ${side * 252},-560`, '#20304e', 26))
    const glass = ctx.createLinearGradient(-160, -716, 170, -566)
    glass.addColorStop(0, '#e6fbff')
    glass.addColorStop(0.5, '#7fd9ee')
    glass.addColorStop(1, '#2f9fc4')
    ctx.save()
    ctx.shadowColor = 'rgba(90,40,4,.55)'
    ctx.shadowBlur = 15
    ctx.shadowOffsetY = 8
    ctx.strokeStyle = '#e29a10'
    ctx.lineWidth = 36
    ctx.stroke(mask)
    ctx.restore()
    ctx.fillStyle = glass
    ctx.fill(mask)
    ctx.save()
    ctx.clip(mask)
    ;[[-120, 26], [-78, 10], [96, 18]].forEach(([x, width]) => stroke(ctx, `M${x - 24},-550 L${x + 42},-730`, 'rgba(255,255,255,.6)', width))
    ctx.restore()
    ctx.strokeStyle = '#ffd23c'
    ctx.lineWidth = 22
    ctx.stroke(mask)
    stroke(ctx, 'M-170,-690 C-130,-712 -70,-717 -10,-717', 'rgba(255,255,255,.8)', 6)
  }

  /* The tube runs up beside the head and bends over at the top. */
  function drawSnorkel(ctx) {
    const tube = 'M-250,-470 C-318,-500 -326,-600 -318,-700 L-312,-812 C-310,-856 -270,-862 -248,-840'
    ctx.save()
    ctx.shadowColor = 'rgba(40,30,60,.4)'
    ctx.shadowBlur = 11
    stroke(ctx, tube, '#c2264e', 42)
    ctx.restore()
    stroke(ctx, tube, '#f4557a', 32)
    ctx.save()
    ctx.translate(-8, -3)
    stroke(ctx, tube, 'rgba(255,255,255,.55)', 7)
    ctx.restore()
    stroke(ctx, 'M-337,-742 L-294,-738', '#ffffff', 21)
  }

  /* Seen from the front: only the near half of the ring. */
  const RING = 'M-348,-216 C-322,-152 -180,-124 0,-124 C180,-124 322,-152 348,-216 C366,-128 318,-66 236,-44 C150,-20 -150,-20 -236,-44 C-318,-66 -366,-128 -348,-216 Z'
  function drawRing(ctx) {
    const ring = new Path2D(RING)
    ctx.save()
    ctx.shadowColor = 'rgba(20,60,80,.42)'
    ctx.shadowBlur = 20
    ctx.shadowOffsetY = 7
    ctx.fillStyle = '#ffffff'
    ctx.fill(ring)
    ctx.restore()
    ctx.save()
    ctx.clip(ring)
    ctx.fillStyle = '#18b3ae'
    for (let i = -3; i <= 3; i += 1) {
      const [x, lean] = [i * 118, i * 16]
      ctx.fill(new Path2D(`M${x - 30},-230 L${x + 30},-230 L${x + 24 - lean},0 L${x - 24 - lean},0 Z`))
    }
    const shade = ctx.createLinearGradient(0, -210, 0, -20)
    shade.addColorStop(0, 'rgba(255,255,255,.5)')
    shade.addColorStop(0.4, 'rgba(255,255,255,0)')
    shade.addColorStop(1, 'rgba(10,60,80,.36)')
    ctx.fillStyle = shade
    ctx.fill(ring)
    ctx.restore()
    stroke(ctx, 'M-312,-158 C-262,-116 -160,-100 -60,-97', 'rgba(255,255,255,.9)', 12)
  }

  function drawValve(ctx, side) {
    ctx.save()
    ctx.scale(side, 1)
    const half = new Path2D('M-8,18 C-76,14 -112,-26 -104,-74 C-60,-104 48,-104 92,-70 C100,-26 62,14 8,18 Z')
    const nacre = ctx.createLinearGradient(-100, -90, 90, 20)
    ;[[0, '#ffe9ee'], [0.4, '#ffc4d2'], [0.7, '#f7dcf6'], [1, '#e58fae']].forEach(([at, color]) => nacre.addColorStop(at, color))
    ctx.fillStyle = nacre
    ctx.fill(half)
    ctx.strokeStyle = '#c96585'
    ctx.lineWidth = 6
    ctx.stroke(half)
    ;[-70, -36, 0, 34, 64].forEach((x) => stroke(ctx, `M0,10 L${x},-78`, 'rgba(201,101,133,.4)', 4.5))
    ctx.restore()
  }

  /* Phu Quoc is known for its pearls. */
  function drawShell(ctx) {
    ctx.save()
    ctx.shadowColor = 'rgba(90,20,50,.45)'
    ctx.shadowBlur = 12
    ctx.shadowOffsetY = 4
    ctx.translate(0, -20)
    drawValve(ctx, 1)
    ctx.translate(0, 12)
    ctx.scale(1, -0.5)
    drawValve(ctx, -1)
    ctx.restore()
    const pearl = ctx.createRadialGradient(-11, -48, 2, 0, -36, 34)
    pearl.addColorStop(0, '#ffffff')
    pearl.addColorStop(0.55, '#f3f1fb')
    pearl.addColorStop(1, '#b7b4d4')
    ctx.save()
    ctx.shadowColor = 'rgba(90,30,70,.5)'
    ctx.shadowBlur = 9
    ctx.fillStyle = pearl
    ctx.beginPath()
    ctx.arc(0, -34, 31, 0, TAU)
    ctx.fill()
    ctx.restore()
  }

  /* Two dabs of sun cream on each cheek. */
  const drawCream = (ctx) => [-1, 1].forEach((side) => {
    stroke(ctx, `M${side * 186},-398 L${side * 222},-406`, 'rgba(255,255,255,.95)', 15)
    stroke(ctx, `M${side * 190},-374 L${side * 218},-380`, 'rgba(255,255,255,.95)', 11)
  })

  const { recipes, bodyShade } = parts.create({ colors: parts.ORANGE, tint })
  const phuquoc = {
    shade: bodyShade,
    costume: {
      faceDrop: 44,
      behind: (ctx, sprites) => draw(ctx, sprites.snorkel),
      onBody: (ctx, sprites) => draw(ctx, sprites.mask),
      onFace: drawCream,
      inHand(ctx, sprites) {
        ctx.translate(12, 2)
        ctx.scale(0.88, 0.88)
        draw(ctx, sprites.shell)
      },
      inFront(ctx, sprites, time) {
        ctx.save()
        ctx.translate(0, Math.sin(time * 1.8) * 5)
        draw(ctx, sprites.ring)
        ctx.restore()
      },
    },
    recipes: {
      foot: recipes.foot,
      mask: () => still({ x: -270, y: -744, w: 540, h: 210 }, drawMask),
      snorkel: () => still({ x: -350, y: -880, w: 150, h: 440 }, drawSnorkel),
      ring: () => still({ x: -364, y: -224, w: 728, h: 212 }, drawRing),
      shell: () => still({ x: -124, y: -130, w: 248, h: 190 }, drawShell),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, phuquoc } }
})(window)
