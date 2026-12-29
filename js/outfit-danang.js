/* Non la Coco: the palm-leaf cone hat of Vietnam, a silk ao dai and a lotus. */
(function (root) {
  const { parts } = root.Coco
  const { still, stroke, draw, mix, smooth, TAU } = root.Coco.fur

  const FACE_DROP = 38
  const SILK = [236, 92, 128]
  const collarLine = (x, y) => y - x * x * 0.0007
  const tint = {
    body(x, y, fur) {
      const line = collarLine(x, y)
      const fold = 0.5 + 0.5 * Math.sin((x + y * 0.16) / 26)
      const silk = mix(mix(SILK, [255, 150, 172], fold * 0.4), [168, 44, 84], 0.5 * smooth(0.6, 1, Math.abs(x) / 277))
      return mix(fur, silk, smooth(-322, -316, line))
    },
    arm: (x, y, fur) => mix(fur, mix(SILK, [190, 58, 98], smooth(-100, 30, y)), smooth(-128, -122, y)),
  }

  const HAT = 'M0,-884 C10,-884 20,-876 28,-866 L352,-590 C364,-578 356,-566 338,-562 C220,-534 -220,-534 -338,-562 C-356,-566 -364,-578 -352,-590 L-28,-866 C-20,-876 -10,-884 0,-884 Z'
  function drawHat(ctx) {
    const hat = new Path2D(HAT)
    const straw = ctx.createLinearGradient(-300, -700, 330, -560)
    ;[[0, '#fbe6ae'], [0.4, '#fff3cf'], [0.7, '#f0cf85'], [1, '#cf9f4e']].forEach(([at, color]) => straw.addColorStop(at, color))
    ctx.save()
    ctx.shadowColor = 'rgba(92,46,6,.55)'
    ctx.shadowBlur = 24
    ctx.shadowOffsetY = 13
    ctx.fillStyle = straw
    ctx.fill(hat)
    ctx.restore()
    ctx.save()
    ctx.clip(hat)
    for (let i = -13; i <= 13; i += 1) stroke(ctx, `M${i * 1.6},-880 L${i * 28},-530`, `rgba(158,104,36,${i % 2 ? 0.16 : 0.3})`, 3.4)
    for (let i = 1; i <= 9; i += 1) {
      const y = -880 + i * 34
      const half = i * 40
      stroke(ctx, `M${-half},${y} Q0,${y + 16 + i * 3} ${half},${y}`, 'rgba(150,94,30,.42)', 4.4)
    }
    ctx.restore()
    stroke(ctx, 'M-346,-576 C-220,-546 220,-546 346,-576', '#a9712c', 9)
    stroke(ctx, 'M-344,-582 C-220,-552 220,-552 344,-582', '#ffe9b4', 4)
  }

  /* The ribbon that ties under the chin. */
  function drawRibbon(ctx) {
    ;[-1, 1].forEach((side) => {
      stroke(ctx, `M${side * 246},-540 C${side * 268},-440 ${side * 226},-346 ${side * 120},-306`, '#8a3fa0', 17)
      stroke(ctx, `M${side * 243},-540 C${side * 264},-440 ${side * 223},-349 ${side * 118},-309`, '#c07ad2', 6)
    })
  }

  /* Mandarin collar, the slanted closing and small gold flowers. */
  function drawDress(ctx) {
    ctx.save()
    ctx.shadowColor = 'rgba(90,10,40,.4)'
    ctx.shadowBlur = 9
    ctx.shadowOffsetY = 3
    stroke(ctx, 'M-262,-272 C-170,-318 -90,-330 0,-330 C90,-330 170,-318 262,-272', '#ffd36a', 15)
    ctx.restore()
    stroke(ctx, 'M22,-322 C70,-280 130,-250 214,-236', '#ffd36a', 8)
    ;[[48, -302], [104, -262], [172, -240]].forEach(([x, y]) => { ctx.fillStyle = '#fff1bd'; ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.fill() })
    ;[[-150, -214, 25], [-60, -158, 20], [66, -152, 24], [166, -148, 19], [-196, -132, 18], [-18, -236, 17]].forEach(([x, y, r]) => {
      ctx.fillStyle = 'rgba(255,226,140,.95)'
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath()
        ctx.ellipse(x + Math.cos(i * TAU / 5) * r * 0.5, y + Math.sin(i * TAU / 5) * r * 0.5, r * 0.42, r * 0.42, 0, 0, TAU)
        ctx.fill()
      }
      ctx.fillStyle = '#c5325f'
      ctx.beginPath()
      ctx.arc(x, y, r * 0.24, 0, TAU)
      ctx.fill()
    })
  }

  const PETALS = [[-74, 0.7], [74, 0.7], [-48, 0.86], [48, 0.86], [-23, 0.98], [23, 0.98], [0, 1.04]]
  function drawLotus(ctx) {
    stroke(ctx, 'M6,96 C-6,40 6,0 0,-44', '#3f7f3e', 14)
    stroke(ctx, 'M3,92 C-9,40 3,0 -3,-40', '#86c06a', 5)
    PETALS.forEach(([angle, size]) => {
      ctx.save()
      ctx.translate(0, -44)
      ctx.rotate((angle * Math.PI) / 180)
      ctx.scale(size, size)
      const petal = ctx.createLinearGradient(0, 0, 0, -124)
      petal.addColorStop(0, '#fff3f4')
      petal.addColorStop(0.5, '#ffb9cb')
      petal.addColorStop(1, '#ee6d95')
      ctx.shadowColor = 'rgba(120,20,60,.4)'
      ctx.shadowBlur = 8
      ctx.fillStyle = petal
      ctx.fill(new Path2D('M0,6 C-40,-24 -36,-88 0,-126 C36,-88 40,-24 0,6 Z'))
      ctx.restore()
    })
    ctx.fillStyle = '#ffd24d'
    ctx.beginPath()
    ctx.ellipse(0, -48, 21, 13, 0, 0, TAU)
    ctx.fill()
  }

  const { recipes, bodyShade } = parts.create({ colors: parts.ORANGE, tint })
  const danang = {
    shade: bodyShade,
    costume: {
      faceDrop: FACE_DROP,
      onBody(ctx, sprites) {
        draw(ctx, sprites.dress)
        ctx.save()
        ctx.translate(0, -30)
        ctx.scale(0.93, 0.95)
        draw(ctx, sprites.hat)
        ctx.restore()
      },
      onFace(ctx, sprites) { // over the cheeks, which rise when Coco smiles
        ctx.save()
        ctx.translate(0, -FACE_DROP)
        draw(ctx, sprites.ribbon)
        ctx.restore()
      },
      inHand(ctx, sprites) {
        ctx.translate(34, -4)
        ctx.rotate(0.22)
        draw(ctx, sprites.lotus)
      },
    },
    recipes: {
      body: recipes.body, arm: recipes.arm,
      hat: () => still({ x: -370, y: -896, w: 740, h: 384 }, drawHat),
      ribbon: () => still({ x: -290, y: -560, w: 580, h: 270 }, drawRibbon),
      dress: () => still({ x: -280, y: -345, w: 560, h: 240 }, drawDress),
      lotus: () => still({ x: -150, y: -190, w: 300, h: 300 }, drawLotus),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, danang } }
})(window)
