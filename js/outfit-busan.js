/* Seagull Coco: white feathers, grey wings with dark tips, a yellow beak, a sailor collar and a stick of fish cake. */
(function (root) {
  const { parts } = root.Coco
  const { bake, still, stroke, draw, mix, smooth, TAU } = root.Coco.fur

  const FEATHER = {
    sky: [255, 255, 255], face: [250, 251, 253], chin: [238, 243, 249], belly: [206, 218, 232], edge: [232, 239, 247],
    limb: [168, 184, 204], limbDark: [122, 140, 164], brow: [[92, 104, 124], [56, 66, 86]], pad: [226, 234, 243],
  }
  const tint = {
    arm: (x, y, fur) => mix(fur, [58, 68, 88], smooth(-176, -206, y + Math.abs(x) * 0.2)),
    foot: (x, y) => mix([255, 176, 58], [232, 118, 22], smooth(-110, 0, y)),
  }

  /* The upper half of the beak; Coco's own mouth is the lower half. */
  const BEAK = 'M-92,-436 C-78,-474 -40,-500 0,-502 C40,-500 78,-474 92,-436 C62,-420 34,-424 14,-398 C8,-390 -8,-390 -14,-398 C-34,-424 -62,-420 -92,-436 Z'
  const bakeBeak = () => bake({ x: -96, y: -506, w: 192, h: 120 }, new Path2D(BEAK), {
    shade: (x, y) => mix([255, 214, 86], [240, 142, 28], smooth(-500, -400, y + Math.abs(x) * 0.3)),
    direction: (x) => Math.PI / 2 - x * 0.006, length: 3.5, density: 0.8, width: 1.1, contrast: 0.4, seed: 161,
    after: (ctx) => {
      stroke(ctx, 'M-30,-468 L-22,-462 M30,-468 L22,-462', '#a85a10', 7)
      stroke(ctx, 'M-52,-468 C-36,-482 -20,-489 -4,-491', 'rgba(255,255,255,.7)', 6)
    },
  })

  const COLLAR = 'M-276,-322 C-180,-262 180,-262 276,-322 L280,-216 C190,-160 100,-146 0,-196 C-100,-146 -190,-160 -280,-216 Z'
  function drawCollar(ctx) {
    const cloth = ctx.createLinearGradient(0, -320, 0, -150)
    cloth.addColorStop(0, '#2f63a8')
    cloth.addColorStop(1, '#1d427a')
    ctx.save()
    ctx.shadowColor = 'rgba(20,34,66,.4)'
    ctx.shadowBlur = 14
    ctx.shadowOffsetY = 6
    ctx.fillStyle = cloth
    ctx.fill(new Path2D(COLLAR))
    ctx.restore()
    ;[[-14, 6], [-28, 6]].forEach(([lift, width]) =>
      stroke(ctx, `M-272,${-216 + lift} C-186,${-168 + lift} -100,${-154 + lift} 0,${-204 + lift} C100,${-154 + lift} 186,${-168 + lift} 272,${-216 + lift}`, '#ffffff', width))
    drawKnot(ctx)
  }

  function drawKnot(ctx) {
    ctx.save()
    ctx.shadowColor = 'rgba(80,10,20,.45)'
    ctx.shadowBlur = 9
    ctx.shadowOffsetY = 4
    ctx.fillStyle = '#e2443f'
    ;['M-8,-222 C-46,-196 -66,-150 -62,-104 L-26,-122 C-22,-154 -8,-186 8,-204 Z', 'M8,-222 C46,-196 66,-150 62,-104 L26,-122 C22,-154 8,-186 -8,-204 Z'].forEach((d) => ctx.fill(new Path2D(d)))
    ctx.fillStyle = '#c9312f'
    ctx.beginPath()
    ctx.ellipse(0, -216, 27, 23, 0, 0, TAU)
    ctx.fill()
    ctx.restore()
    stroke(ctx, 'M-14,-226 Q-4,-233 8,-229', 'rgba(255,255,255,.55)', 5)
  }

  /* Busan eomuk: one long fish cake folded onto a skewer. */
  function drawFishCake(ctx) {
    ctx.rotate(0.14)
    stroke(ctx, 'M0,96 L0,-196', '#c99655', 11)
    const cake = 'M-46,-150 C-50,-178 44,-182 46,-150 C48,-122 -44,-126 -44,-98 C-44,-70 46,-74 46,-46 C46,-18 -44,-22 -44,4 C-42,30 40,28 46,8'
    ctx.save()
    ctx.shadowColor = 'rgba(80,44,10,.45)'
    ctx.shadowBlur = 11
    ctx.shadowOffsetY = 4
    stroke(ctx, cake, '#b9782f', 46)
    ctx.restore()
    stroke(ctx, cake, '#efc27a', 37)
    stroke(ctx, cake, '#f8dca4', 17)
    ;[[-18, -156], [22, -118], [-22, -88], [18, -54], [-14, -14], [20, 14]].forEach(([x, y], i) => {
      ctx.fillStyle = ['#e07a3c', '#6f9a3e'][i % 2]
      ctx.beginPath()
      ctx.ellipse(x, y, 6, 4, i, 0, TAU)
      ctx.fill()
    })
  }

  const { recipes, bodyShade } = parts.create({ colors: FEATHER, tint })
  const busan = {
    shade: bodyShade,
    costume: {
      mouthDrop: 12,
      onBody: (ctx, sprites) => draw(ctx, sprites.collar),
      onFace(ctx, sprites) {
        ctx.save()
        ctx.translate(0, -80)
        ctx.scale(0.8, 0.8)
        draw(ctx, sprites.beak)
        ctx.restore()
      },
      inHand: (ctx, sprites) => draw(ctx, sprites.cake),
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot, brow: recipes.brow, pads: recipes.pads, beak: bakeBeak,
      collar: () => still({ x: -286, y: -330, w: 572, h: 240 }, drawCollar),
      cake: () => still({ x: -100, y: -220, w: 200, h: 336 }, drawFishCake),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, busan } }
})(window)
