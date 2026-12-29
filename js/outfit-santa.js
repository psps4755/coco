/* Santa Coco: a red hat with a soft white brim, a cloud of a beard, a belted coat, mittens and a present. */
(function (root) {
  const { parts } = root.Coco
  const { bake, still, stroke, draw, mix, smooth, TAU } = root.Coco.fur
  const RED = [218, 42, 48]
  const DEEP = [140, 16, 32]
  const WOOL = [255, 253, 248]
  const FACE_DROP = 36

  const tint = {
    body(x, y, fur) {
      const line = y - x * x * 0.0005
      const cloth = mix(RED, DEEP, 0.75 * smooth(0.55, 1, Math.abs(x) / 277) + 0.2 * smooth(-200, -60, y))
      const trim = Math.max(1 - smooth(20, 25, Math.abs(x)), smooth(-92, -86, line))
      return mix(fur, mix(cloth, WOOL, trim), smooth(-322, -314, line))
    },
    arm: (x, y, fur) => mix(mix(fur, [44, 122, 78], smooth(-134, -142, y)), mix(WOOL, mix(RED, DEEP, smooth(-60, 30, y)), smooth(-104, -98, y)), smooth(-142, -134, y)),
    foot: (x, y) => mix(WOOL, mix([70, 64, 72], [26, 22, 32], smooth(-90, 0, y)), smooth(-96, -90, y)),
  }

  /* The tip of the hat falls over to the left. */
  const HAT = 'M-250,-588 C-244,-690 -222,-760 -168,-800 C-214,-816 -270,-802 -312,-750 C-326,-726 -350,-742 -344,-768 C-318,-866 -190,-930 -40,-918 C130,-904 246,-760 250,-588 C150,-624 -150,-624 -250,-588 Z'
  const bakeHat = (run = bake) => run({ x: -350, y: -922, w: 604, h: 338 }, new Path2D(HAT), {
    shade: (x, y) => mix(mix([240, 66, 66], RED, smooth(-880, -740, y)), DEEP, Math.max(0.8 * smooth(150, 260, x), 0.75 * smooth(30, 0, Math.abs(y + 802 + (x + 168) * 0.5)) * smooth(-60, -150, x))),
    direction: (x) => Math.PI / 2 - x * 0.003, length: 6, density: 0.5, width: 1.3, contrast: 0.6, seed: 211,
  })
  const puff = (seed, length = 17) => ({
    shade: (x, y) => mix(WOOL, [204, 212, 228], 0.8 * smooth(0, 1, (y - seed.top) / seed.height)),
    direction: seed.flow, length, density: 0.46, width: 1.7, contrast: 0.75, seed: seed.id,
  })
  const BRIM = 'M-276,-622 C-150,-672 150,-672 276,-622 C300,-600 296,-556 270,-546 C150,-592 -150,-592 -270,-546 C-296,-556 -300,-600 -276,-622 Z'
  const bakeBrim = (run = bake) => run({ x: -300, y: -664, w: 600, h: 124 }, new Path2D(BRIM), puff({ id: 213, top: -660, height: 110, flow: (x, y) => Math.atan2(y + 606, x * 0.12) }))
  function bakePom() {
    const ball = new Path2D()
    ball.arc(0, 0, 54, 0, TAU)
    return bake({ x: -56, y: -56, w: 112, h: 112 }, ball, puff({ id: 217, top: -54, height: 108, flow: (x, y) => Math.atan2(y, x) }))
  }
  const BEARD = 'M-222,-432 C-170,-404 -132,-446 -84,-458 C-40,-468 40,-468 84,-458 C132,-446 170,-404 222,-432 C250,-360 216,-296 172,-262 C140,-222 96,-196 0,-182 C-96,-196 -140,-222 -172,-262 C-216,-296 -250,-360 -222,-432 Z'
  const bakeBeard = (run = bake) => run({ x: -240, y: -468, w: 480, h: 292 }, new Path2D(BEARD), puff({ id: 219, top: -440, height: 270, flow: (x, y) => Math.PI / 2 - x * 0.005 + Math.sin(y / 26 + x / 40) * 0.35 }, 22))

  function drawBelt(ctx) {
    ctx.save()
    ctx.shadowColor = 'rgba(60,10,20,.45)'
    ctx.shadowBlur = 9
    ctx.shadowOffsetY = 3
    ctx.fillStyle = '#26222c'
    ctx.fill(new Path2D('M-277,-190 C-170,-132 170,-132 277,-190 L274,-140 C160,-82 -160,-82 -274,-140 Z'))
    ctx.restore()
    stroke(ctx, 'M-270,-178 C-170,-122 170,-122 270,-178', 'rgba(255,255,255,.2)', 6)
    stroke(ctx, 'M-42,-158 H42 V-92 H-42 Z', '#a86f10', 20)
    stroke(ctx, 'M-42,-158 H42 V-92 H-42 Z', '#f6c945', 13)
    stroke(ctx, 'M-4,-125 H40', '#f6c945', 9)
  }

  function drawSack(ctx) {
    const cloth = ctx.createRadialGradient(-40, -120, 20, 0, -60, 220)
    cloth.addColorStop(0, '#c79a63')
    cloth.addColorStop(1, '#84582c')
    ctx.save()
    ctx.shadowColor = 'rgba(60,30,4,.4)'
    ctx.shadowBlur = 16
    ctx.fillStyle = cloth
    ctx.fill(new Path2D('M-44,-196 C-140,-150 -186,-40 -150,60 C-120,120 120,120 150,60 C186,-40 140,-150 44,-196 C60,-222 80,-244 74,-256 C30,-236 -30,-236 -74,-256 C-80,-244 -60,-222 -44,-196 Z'))
    ctx.restore()
    stroke(ctx, 'M-46,-196 Q0,-178 46,-196', '#f6c945', 15)
    ;['M-30,-160 Q-70,-80 -64,20', 'M34,-160 Q70,-90 70,10'].forEach((d) => stroke(ctx, d, 'rgba(70,40,10,.35)', 8))
  }

  function drawPresent(ctx) {
    ctx.rotate(0.08)
    ctx.save()
    ctx.shadowColor = 'rgba(10,50,40,.45)'
    ctx.shadowBlur = 12
    ctx.shadowOffsetY = 4
    ctx.fillStyle = '#2f9c74'
    ctx.fillRect(-70, -40, 140, 112)
    ctx.fillStyle = '#3cb487'
    ctx.fillRect(-80, -66, 160, 40)
    ctx.restore()
    ctx.fillStyle = '#ffd34f'
    ctx.fillRect(-15, -66, 30, 138)
    ;[-1, 1].forEach((side) => stroke(ctx, `M0,-68 C${side * 26},-128 ${side * 84},-120 ${side * 66},-88 C${side * 56},-70 ${side * 20},-66 0,-68`, '#ffd34f', 17))
    ctx.fillStyle = '#ffb52e'
    ctx.beginPath()
    ctx.arc(0, -72, 15, 0, TAU)
    ctx.fill()
  }

  /* The hat hides Coco's leaves, so two of them grow out of the top. */
  function drawSprout(ctx, sprites) {
    ;[['leaf', -46, 0.62], ['leafLit', 34, 0.76]].forEach(([name, angle, size]) => {
      ctx.save()
      ctx.translate(52, -892)
      ctx.rotate((angle * Math.PI) / 180)
      ctx.scale(size, size)
      draw(ctx, sprites[name])
      ctx.restore()
    })
  }

  const { recipes } = parts.create({ colors: parts.ORANGE, tint })
  const santa = {
    shade: () => WOOL, // the cheeks that rise when Coco smiles are beard
    costume: {
      faceDrop: FACE_DROP,
      behind: drawSprout,
      backdrop(ctx, sprites) {
        ctx.save()
        ctx.translate(-254, -108)
        ctx.rotate(-0.16)
        draw(ctx, sprites.sack)
        ctx.restore()
      },
      onBody(ctx, sprites, time) {
        draw(ctx, sprites.belt)
        draw(ctx, sprites.beard)
        draw(ctx, sprites.hat)
        draw(ctx, sprites.brim)
        ctx.save()
        ctx.translate(-336 + Math.sin(time * 2.2) * 5, -712)
        draw(ctx, sprites.pom)
        ctx.restore()
      },
      onLid(ctx, sprites) {
        ctx.translate(0, -FACE_DROP)
        draw(ctx, sprites.beard)
      },
      inHand: (ctx, sprites) => draw(ctx, sprites.present),
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot,
      hat: bakeHat, brim: bakeBrim, pom: bakePom, beard: bakeBeard,
      belt: () => still({ x: -284, y: -196, w: 568, h: 126 }, drawBelt),
      sack: () => still({ x: -190, y: -266, w: 380, h: 390 }, drawSack),
      present: () => still({ x: -100, y: -140, w: 200, h: 230 }, drawPresent),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, santa } }
})(window)
