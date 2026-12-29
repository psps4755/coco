/* Merlion Coco: a lion's mane, a coat of fish scales, a tail fin and the famous jet of water. */
(function (root) {
  const { parts } = root.Coco
  const { bake, still, stroke, draw, mix, smooth, TAU } = root.Coco.fur

  const STONE = {
    sky: [255, 252, 242], face: [252, 243, 224], chin: [244, 230, 204], belly: [206, 196, 186], edge: [230, 220, 206],
    limb: [246, 234, 212], limbDark: [198, 180, 154], brow: [[150, 104, 50], [110, 70, 28]], pad: [240, 186, 142],
  }
  const SCALE = 62

  /* Overlapping rows of round scales. */
  function scales(x, y) {
    const row = Math.floor(y / (SCALE * 0.5))
    const cx = (x + (row % 2 ? SCALE / 2 : 0) + SCALE * 40) % SCALE - SCALE / 2
    const cy = y - row * SCALE * 0.5
    const edge = Math.hypot(cx, cy + 6) / (SCALE * 0.56)
    const base = mix([140, 216, 218], [76, 156, 190], smooth(-320, -70, y))
    return mix(mix(base, [232, 252, 250], 0.7 * (1 - smooth(0, 0.8, edge))), [36, 104, 146], smooth(0.8, 1, edge) * 0.75)
  }
  const tint = {
    body(x, y, fur) {
      const line = y - x * x * 0.0004
      const coat = mix(scales(x, y), [48, 110, 150], 0.35 * smooth(0.75, 1, Math.abs(x) / 277))
      return mix(fur, coat, smooth(-300, -290, line))
    },
    foot: (x, y) => mix([112, 196, 206], [44, 122, 160], smooth(-110, 0, y)),
  }

  /* One lock of the mane, combed outwards; the ring of locks frames the face. */
  const LOCK = 'M-44,20 C-70,-40 -62,-120 -10,-172 C0,-182 14,-178 14,-164 C16,-140 34,-134 48,-142 C60,-148 70,-138 64,-124 C44,-76 58,-20 40,20 Z'
  const bakeLock = (run = bake) => run({ x: -72, y: -184, w: 144, h: 208 }, new Path2D(LOCK), {
    shade: (x, y) => mix([250, 196, 92], [178, 92, 26], smooth(-150, 0, y + x * 0.4)),
    direction: (x) => -Math.PI / 2 + x * 0.012, length: 9, density: 0.45, width: 1.5, contrast: 1.1, seed: 181,
  })
  const LOCKS = Array.from({ length: 15 }, (_, i) => -140 + i * 20)
  function drawMane(ctx, sprites, time) {
    ;[[1.02, 10], [0.86, 0]].forEach(([size, turn]) => LOCKS.forEach((angle, i) => {
      const a = ((angle + turn + Math.sin(time * 1.5 + i) * 1.2) * Math.PI) / 180
      ctx.save()
      ctx.translate(Math.sin(a) * 206, -474 - Math.cos(a) * 160)
      ctx.rotate(a)
      ctx.scale((i % 2 ? -1 : 1) * size, size)
      draw(ctx, sprites.lock)
      ctx.restore()
    }))
  }

  const EAR = 'M-56,30 C-76,-30 -50,-84 0,-88 C50,-84 76,-30 56,30 Z'
  const bakeEar = () => bake({ x: -74, y: -92, w: 148, h: 126 }, new Path2D(EAR), {
    shade: (x, y) => mix([232, 160, 124], [255, 246, 226], smooth(24, 46, Math.hypot(x, (y + 24) * 0.9))),
    direction: (x, y) => Math.atan2(y - 30, x), length: 7, density: 0.55, width: 1.3, contrast: 0.7, seed: 183,
  })

  function drawTail(ctx) {
    const fin = new Path2D('M10,20 C-40,-40 -70,-70 -150,-92 C-190,-104 -186,-140 -150,-146 C-96,-154 -50,-130 -28,-98 C-34,-150 -20,-196 26,-222 C54,-238 80,-214 70,-184 C52,-130 58,-60 70,10 Z')
    const skin = ctx.createLinearGradient(-150, -200, 60, 20)
    skin.addColorStop(0, '#c4f0ee')
    skin.addColorStop(0.6, '#5fb4cc')
    skin.addColorStop(1, '#2f7ba6')
    ctx.save()
    ctx.shadowColor = 'rgba(16,60,90,.45)'
    ctx.shadowBlur = 14
    ctx.fillStyle = skin
    ctx.fill(fin)
    ctx.restore()
    stroke(ctx, 'M20,0 C-20,-60 -70,-100 -140,-118 M26,-6 C-4,-60 -50,-96 -108,-126 M36,-10 C20,-80 24,-150 48,-198 M48,-10 C40,-70 46,-130 60,-180', 'rgba(20,86,120,.5)', 6)
  }

  /* The jet arcs out of the mouth and splashes on the ground. */
  function drawWater(ctx, _sprites, time) {
    const sway = Math.sin(time * 5) * 4
    const jet = `M10,-372 C-40,-330 ${-190 + sway},-330 ${-236 + sway},-30`
    ;[[62, 'rgba(120,206,240,.55)'], [46, 'rgba(164,226,250,.8)'], [22, 'rgba(236,251,255,.95)']].forEach(([width, color]) => stroke(ctx, jet, color, width))
    ;[[-296, -44, 17], [-184, -36, 14], [-318, -96, 10], [-160, -84, 9], [-240, -8, 20]].forEach(([x, y, r], i) => {
      const hop = Math.abs(Math.sin(time * 3 + i * 1.3)) * 16
      ctx.fillStyle = 'rgba(176,230,250,.95)'
      ctx.beginPath()
      ctx.arc(x, y - hop, r, 0, TAU)
      ctx.fill()
    })
  }

  const { recipes, bodyShade } = parts.create({ colors: STONE, tint })
  const singapore = {
    shade: bodyShade,
    costume: {
      faceDrop: 14,
      backdrop(ctx, sprites, time) {
        ctx.save()
        ctx.translate(262, -70)
        ctx.scale(-1, 1)
        ctx.rotate(-0.25 + Math.sin(time * 2) * 0.06)
        draw(ctx, sprites.tail)
        ctx.restore()
        drawMane(ctx, sprites, time)
      },
      onBody(ctx, sprites) {
        ;[-1, 1].forEach((side) => {
          ctx.save()
          ctx.translate(side * 176, -640)
          ctx.rotate(side * 0.55)
          draw(ctx, sprites.ear)
          ctx.restore()
        })
      },
      inFront: drawWater,
    },
    recipes: {
      body: recipes.body, arm: recipes.arm, foot: recipes.foot, brow: recipes.brow, pads: recipes.pads,
      lock: bakeLock, ear: bakeEar, tail: () => still({ x: -190, y: -240, w: 280, h: 270 }, drawTail),
    },
  }
  root.Coco = { ...root.Coco, outfits: { ...root.Coco.outfits, singapore } }
})(window)
