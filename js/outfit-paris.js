/* Painter Coco: a red beret, a striped sailor shirt, a brush and a palette. */
(function (root) {
  const { parts } = root.Coco
  const { bake, still, stroke, draw, mix, smooth, TAU } = root.Coco.fur
  const WHITE = [250, 246, 238]
  const NAVY = [38, 52, 104]

  const stripe = (v) => mix(WHITE, NAVY, smooth(0.52, 0.6, v) * (1 - smooth(0.9, 0.98, v)))
  const wrap = (v) => v - Math.floor(v)
  const tint = {
    body(x, y, fur) {
      const line = y - x * x * 0.0005 // the shirt curves with the belly
      const shirt = mix(stripe(wrap((line + 300) / 46)), [176, 176, 196], 0.4 * smooth(0.72, 1, Math.abs(x) / 277))
      return mix(fur, shirt, smooth(-306, -300, line) * (1 - smooth(-112, -106, line)))
    },
    arm: (x, y, fur) => mix(fur, stripe(wrap((y + 122) / 42)), smooth(-124, -118, y)),
  }

  const BERET = 'M-236,-566 C-296,-598 -276,-668 -196,-700 C-108,-736 60,-748 158,-706 C226,-676 250,-628 222,-596 C206,-578 150,-592 92,-600 C0,-612 -130,-596 -190,-566 C-206,-558 -222,-558 -236,-566 Z'
  const bakeBeret = () => bake({ x: -290, y: -742, w: 540, h: 188 }, new Path2D(BERET), {
    shade: (x, y) => mix([240, 74, 72], [150, 20, 38], smooth(-690, -566, y + Math.abs(x) * 0.1)),
    direction: (x, y) => Math.atan2(y + 640, x * 0.6), length: 4, density: 0.6, width: 1.15, contrast: 0.55, seed: 131,
  })

  /* Beret plus the leather band that sits on the forehead. */
  function drawBeret(ctx, sprites) {
    draw(ctx, sprites.beret)
    stroke(ctx, 'M-226,-562 C-160,-594 -20,-612 92,-600 C150,-592 200,-582 222,-594', '#5e0f20', 13)
  }

  const PAINTS = [[-74, -34, '#e8413c'], [-26, -62, '#f7b51d'], [34, -58, '#2fa866'], [80, -22, '#2f74d8'], [-70, 22, '#8a58d6']]
  function drawPalette(ctx) {
    const board = new Path2D('M-126,4 C-130,-66 -62,-104 14,-100 C92,-96 138,-50 130,6 C122,58 66,54 58,34 C50,14 20,14 18,40 C16,84 -30,92 -66,78 C-104,62 -124,40 -126,4 Z')
    const wood = ctx.createLinearGradient(-60, -100, 60, 90)
    wood.addColorStop(0, '#f1cd92')
    wood.addColorStop(1, '#c08a4a')
    ctx.save()
    ctx.shadowColor = 'rgba(60,28,4,.45)'
    ctx.shadowBlur = 14
    ctx.shadowOffsetY = 5
    ctx.fillStyle = wood
    ctx.fill(board)
    ctx.restore()
    ctx.save()
    ctx.clip(board)
    ;[-70, -30, 12, 52].forEach((y) => stroke(ctx, `M-140,${y} C-40,${y - 18} 40,${y + 16} 140,${y - 6}`, 'rgba(140,90,36,.3)', 4))
    ctx.restore()
    PAINTS.forEach(([x, y, color]) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.ellipse(x, y, 25, 20, x * 0.01, 0, TAU)
      ctx.ellipse(x + 13, y + 10, 13, 11, 0, 0, TAU)
      ctx.fill()
      stroke(ctx, `M${x - 12},${y - 7} Q${x - 4},${y - 14} ${x + 6},${y - 12}`, 'rgba(255,255,255,.7)', 4.5)
    })
  }

  function drawBrush(ctx) {
    ctx.rotate(0.2)
    stroke(ctx, 'M0,84 L0,-74', '#7a3f1c', 17)
    stroke(ctx, 'M-4,80 L-4,-70', '#c98148', 6)
    stroke(ctx, 'M0,-74 L0,-106', '#aeb6c2', 23)
    stroke(ctx, 'M-5,-76 L-5,-104', '#eef2f7', 6)
    ctx.fillStyle = '#7a4a26'
    ctx.fill(new Path2D('M-15,-112 C-26,-138 -20,-160 0,-190 C20,-160 26,-138 15,-112 Z'))
    ctx.fillStyle = '#2f74d8'
    ctx.fill(new Path2D('M-21,-140 C-22,-160 -10,-178 0,-194 C10,-178 22,-160 21,-140 C10,-130 4,-148 -4,-136 C-10,-128 -16,-132 -21,-140 Z'))
    stroke(ctx, 'M-9,-152 Q-6,-166 0,-174', 'rgba(255,255,255,.65)', 5)
  }

  /* A dab of paint on the cheek. */
  const drawSmudge = (ctx) => {
    stroke(ctx, 'M168,-404 Q190,-414 208,-404', 'rgba(47,116,216,.85)', 15)
    stroke(ctx, 'M174,-382 Q190,-390 202,-383', 'rgba(247,181,29,.9)', 11)
  }

  const { recipes, bodyShade } = parts.create({ colors: parts.ORANGE, tint })
  const paris = {
    shade: bodyShade,
    costume: {
      faceDrop: 34,
      onBody: drawBeret,
      onFace: drawSmudge,
      inHand: (ctx, sprites) => draw(ctx, sprites.brush),
      inFront(ctx, sprites, time) {
        ctx.save()
        ctx.translate(-224, -196 + Math.sin(time * 1.7) * 5)
        ctx.rotate(-0.16 + Math.sin(time * 1.3) * 0.04)
        draw(ctx, sprites.palette)
        ctx.restore()
      },
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, beret: bakeBeret,
      palette: () => still({ x: -140, y: -112, w: 284, h: 208 }, drawPalette),
      brush: () => still({ x: -60, y: -204, w: 120, h: 300 }, drawBrush),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, paris } }
})(window)
