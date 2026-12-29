/* Ramen Coco: a head of noodles with egg, pork and seaweed, sitting in a red bowl. Same units as coco-parts.js. */
(function (root) {
  const { parts } = root.Coco
  const { still, stroke, draw, TAU } = root.Coco.fur

  const BROTH = {
    sky: [255, 236, 196], face: [252, 220, 166], chin: [246, 206, 146], belly: [214, 156, 92], edge: [234, 184, 122],
    limb: [248, 212, 156], limbDark: [204, 146, 84], brow: [[132, 74, 30], [92, 46, 14]], pad: [238, 168, 112],
  }

  /* Every noodle starts near the crown and falls to one side of the face. */
  const NOODLES = Array.from({ length: 17 }, (_, i) => {
    const t = i / 16 - 0.5
    const side = Math.sign(t) || 1
    const reach = Math.abs(t) * 2
    const x = t * 540
    const end = -604 + reach ** 1.7 * (i % 2 ? 236 : 286)
    return `M${t * 96},-706 C${t * 330},${-708 + reach * 20} ${x - side * 12},${-690 + reach * 50} ${x},${-640 + reach * 60} C${x + side * 10},${end - 60} ${x - side * 10},${end - 30} ${x - side * 2},${end}`
  })
  function drawNoodles(ctx) {
    ctx.save()
    ctx.shadowColor = 'rgba(130,74,10,.6)'
    ctx.shadowBlur = 8
    ctx.shadowOffsetY = 4
    NOODLES.forEach((d) => stroke(ctx, d, '#d99a34', 27))
    ctx.restore()
    NOODLES.forEach((d) => {
      stroke(ctx, d, '#d99a34', 27)
      stroke(ctx, d, '#ffdc7c', 20)
      stroke(ctx, d, '#fff0b4', 7)
    })
  }

  function drawEgg(ctx) {
    ctx.save()
    ctx.translate(-104, -676)
    ctx.rotate(-0.5)
    ctx.shadowColor = 'rgba(90,44,6,.5)'
    ctx.shadowBlur = 12
    ctx.shadowOffsetY = 5
    ;[['#c98a4c', 72, 56], ['#fffaf0', 65, 49]].forEach(([color, rx, ry]) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.ellipse(0, 0, rx, ry, 0, 0, TAU)
      ctx.fill()
      ctx.shadowColor = 'transparent'
    })
    const yolk = ctx.createRadialGradient(-8, -8, 2, 4, 2, 34)
    yolk.addColorStop(0, '#ffc24a')
    yolk.addColorStop(1, '#ee7d14')
    ctx.fillStyle = yolk
    ctx.beginPath()
    ctx.ellipse(6, 2, 34, 29, 0, 0, TAU)
    ctx.fill()
    stroke(ctx, 'M-14,-12 Q-6,-20 6,-19', 'rgba(255,255,255,.75)', 6)
    ctx.restore()
  }

  /* Narutomaki: white fish cake with a pink swirl. */
  function drawSwirl(ctx) {
    ctx.save()
    ctx.translate(108, -664)
    ctx.shadowColor = 'rgba(90,44,6,.5)'
    ctx.shadowBlur = 12
    ctx.shadowOffsetY = 5
    ctx.fillStyle = '#fffdf8'
    ctx.beginPath()
    for (let a = 0; a <= TAU + 0.05; a += 0.05) ctx.lineTo(Math.cos(a) * (55 + 5 * Math.cos(a * 12)), Math.sin(a) * (51 + 5 * Math.cos(a * 12)))
    ctx.fill()
    ctx.shadowColor = 'transparent'
    ctx.strokeStyle = '#f0688e'
    ctx.lineWidth = 10
    ctx.lineCap = 'round'
    ctx.beginPath()
    for (let a = 0.4; a < TAU * 1.8; a += 0.1) ctx.lineTo(Math.cos(a) * a * 3.3, Math.sin(a) * a * 3)
    ctx.stroke()
    ctx.restore()
  }

  /* Two sheets of seaweed stand behind the head. */
  function drawSeaweed(ctx) {
    ;[[168, -700, 0.42], [214, -640, 0.66]].forEach(([x, y, turn]) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(turn)
      const sheet = ctx.createLinearGradient(-60, -120, 60, 80)
      sheet.addColorStop(0, '#2f5a3a')
      sheet.addColorStop(1, '#14301f')
      ctx.shadowColor = 'rgba(10,30,14,.4)'
      ctx.shadowBlur = 9
      ctx.fillStyle = sheet
      ctx.fill(new Path2D('M-62,-136 C-30,-146 30,-130 62,-140 L58,70 L-58,70 Z'))
      ctx.shadowColor = 'transparent'
      ;[-34, -8, 20, 42].forEach((k) => stroke(ctx, `M${k},-126 L${k - 4},60`, 'rgba(140,190,120,.22)', 5))
      ctx.restore()
    })
  }

  const BOWL = 'M-368,-176 C-300,-146 -180,-130 0,-130 C180,-130 300,-146 368,-176 C360,-72 280,12 176,30 L170,52 H-170 L-176,30 C-280,12 -360,-72 -368,-176 Z'
  function drawBowl(ctx) {
    const bowl = new Path2D(BOWL)
    const glaze = ctx.createLinearGradient(-300, -160, 260, 40)
    glaze.addColorStop(0, '#ea4a3c')
    glaze.addColorStop(0.55, '#cf2f2b')
    glaze.addColorStop(1, '#9d1c20')
    ctx.save()
    ctx.shadowColor = 'rgba(80,14,10,.45)'
    ctx.shadowBlur = 20
    ctx.fillStyle = glaze
    ctx.fill(bowl)
    ctx.restore()
    ctx.save()
    ctx.clip(bowl)
    drawMeander(ctx)
    stroke(ctx, 'M-318,-104 C-300,-52 -268,-18 -226,2', 'rgba(255,255,255,.35)', 13)
    ctx.restore()
    stroke(ctx, 'M-366,-174 C-300,-144 -180,-128 0,-128 C180,-128 300,-144 366,-174', '#fff0dc', 13)
  }

  /* The square spiral every ramen bowl has. */
  function drawMeander(ctx) {
    for (let i = -4; i <= 4; i += 1) {
      const x = i * 78
      ctx.save()
      ctx.translate(x, -72 - (x / 368) ** 2 * 34)
      ctx.rotate(-x * 0.0006)
      ctx.lineJoin = ctx.lineCap = 'butt'
      ctx.strokeStyle = '#ffd98a'
      ctx.lineWidth = 7
      ctx.stroke(new Path2D('M-36,22 V-22 H26 V12 H-14 V-6 H8'))
      ctx.restore()
    }
  }

  /* Chopsticks with a bundle of noodles. */
  function drawChopsticks(ctx) {
    ctx.rotate(0.18)
    ;[[-12, -20], [12, 6]].forEach(([foot, top]) => {
      stroke(ctx, `M${foot},92 L${top},-196`, '#7c2a1c', 14)
      stroke(ctx, `M${foot - 3},88 L${top - 3},-190`, '#c25a3c', 5)
    })
    ;[-30, -12, 6, 24].forEach((x, i) => {
      const d = `M${x},-150 C${x - 10},-110 ${x + 14},-90 ${x + (i % 2 ? 8 : -6)},-40`
      stroke(ctx, d, '#d99a34', 19)
      stroke(ctx, d, '#ffdf86', 12)
    })
    stroke(ctx, 'M-40,-152 C-20,-168 18,-168 36,-152', '#d99a34', 20)
    stroke(ctx, 'M-40,-153 C-20,-169 18,-169 36,-153', '#ffe79c', 13)
  }

  const { recipes, bodyShade } = parts.create({ colors: BROTH })
  const fukuoka = {
    shade: bodyShade,
    costume: {
      faceDrop: 40,
      behind: (ctx, sprites) => draw(ctx, sprites.seaweed),
      onBody: (ctx, sprites) => draw(ctx, sprites.topping),
      inHand: (ctx, sprites) => draw(ctx, sprites.chopsticks),
      inFront: (ctx, sprites) => draw(ctx, sprites.bowl),
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot, brow: recipes.brow, pads: recipes.pads,
      seaweed: () => still({ x: 80, y: -880, w: 270, h: 330 }, drawSeaweed),
      topping: () => still({ x: -300, y: -760, w: 600, h: 460 }, (ctx) => { drawNoodles(ctx); drawEgg(ctx); drawSwirl(ctx) }),
      bowl: () => still({ x: -380, y: -190, w: 760, h: 250 }, drawBowl),
      chopsticks: () => still({ x: -90, y: -210, w: 190, h: 320 }, drawChopsticks),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, fukuoka } }
})(window)
