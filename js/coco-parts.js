/* Coco's anatomy: silhouettes, colours and hair direction for every baked part. */
(function (root) {
  const { bake, clamp, smooth, mix, lerp, rgb } = root.Coco.fur

  const ORANGE = {
    sky: [255, 198, 116], face: [250, 166, 76], chin: [242, 148, 58], belly: [208, 94, 26], edge: [228, 124, 44],
    limb: [236, 138, 52], limbDark: [186, 80, 22], brow: [[120, 48, 18], [78, 28, 10]], pad: [226, 124, 60],
  }
  const NIGHT = { top: [196, 82, 22], deep: [128, 42, 10] }
  const DOWN = Math.PI / 2

  const PATHS = {
    body: 'M0,-708 C24,-706 42,-684 90,-672 C178,-648 238,-596 258,-500 C274,-410 280,-330 278,-250 C276,-128 172,-50 0,-50 C-172,-50 -276,-128 -278,-250 C-280,-330 -274,-410 -258,-500 C-238,-596 -178,-648 -90,-672 C-42,-684 -24,-706 0,-708 Z',
    leaf: 'M0,0 C-58,-34 -84,-110 -44,-178 C-32,-198 -14,-214 0,-222 C14,-214 32,-198 44,-178 C84,-110 58,-34 0,0 Z',
    petal: 'M0,0 C-34,-18 -50,-66 -30,-98 C-18,-114 18,-114 30,-98 C50,-66 34,-18 0,0 Z',
    arm: 'M-44,40 C-60,-10 -66,-60 -62,-110 C-60,-140 -62,-160 -56,-184 C-46,-214 -22,-228 4,-226 C32,-224 52,-204 57,-176 C60,-150 58,-110 54,-70 C50,-30 46,10 40,40 Z',
    foot: 'M-196,-140 C-194,-100 -192,-72 -204,-52 C-222,-32 -222,-10 -210,-4 C-180,3 -110,4 -78,-3 C-62,-10 -52,-40 -44,-66 L-30,-140 Z',
    brow: 'M-37,7 C-38,-4 -20,-14 2,-14 C24,-14 39,-7 38,3 C37,13 25,12 8,11 C-8,10 -16,13 -24,15 C-32,17 -37,14 -37,7 Z',
  }

  const bodyFlow = (x, y) => {
    const radial = Math.atan2(y + 450, x)
    const head = 1 - smooth(-430, -330, y)
    const down = DOWN - (x / 277) * 0.75
    if (head <= 0) return down
    const dx = lerp(Math.cos(down), Math.cos(radial), head)
    const dy = lerp(Math.sin(down), Math.sin(radial), head)
    return Math.atan2(dy, dx)
  }

  const leafShade = (tone) => (x, y) => {
    const rib = Math.exp(-((x / 7) ** 2)) * smooth(-205, -150, y)
    const lit = mix([58, 150, 74], [150, 214, 96], clamp(smooth(20, -210, y) * 0.8 + x * 0.003 + tone * 0.18))
    return mix(lit, [34, 116, 60], rib * 0.75)
  }
  const petalShade = (x, y) => mix([240, 120, 146], [255, 214, 222], smooth(-10, -95, y))

  function bakeHeart() {
    const path = new Path2D()
    path.arc(0, 0, 34, 0, Math.PI * 2)
    return bake({ x: -36, y: -36, w: 72, h: 72 }, path, {
      shade: (x, y) => mix([255, 220, 92], [240, 156, 34], smooth(-24, 34, y)), direction: (x, y) => Math.atan2(y, x),
      length: 6, density: 0.6, width: 1.2, contrast: 0.7, seed: 71,
    })
  }

  /* Every part in one set of colours. A tint recolours the fur at (x, y), which is how Coco gets dressed. */
  function create({ colors: C, tint = {} }) {
    const { sky: SKY, face: FACE, chin: CHIN, belly: BELLY, edge: BELLY_EDGE, limb: LIMB, limbDark: LIMB_DARK } = C
    const tinted = (name, shade) => (tint[name] ? (x, y) => tint[name](x, y, shade(x, y)) : shade)

    function plainBody(x, y) {
      const side = Math.abs(x) / 277
      const top = mix(SKY, FACE, smooth(-690, -540, y))
      const head = mix(top, CHIN, smooth(-480, -350, y))
      const headLit = mix(head, SKY, 0.35 * smooth(0.72, 1, side) * smooth(-560, -480, y))
      const rim = clamp(smooth(0.45, 1, side) * 0.85 + smooth(-190, -60, y) * 0.75)
      const belly = mix(BELLY, BELLY_EDGE, rim)
      const chin = y - x * x * 0.0005
      return mix(headLit, belly, smooth(-392, -292, chin))
    }

    const bodyShade = tinted('body', plainBody)

    const armShade = (x, y) => {
      const base = mix(LIMB_DARK, LIMB, smooth(10, -120, y))
      const paw = mix(base, FACE, smooth(-110, -215, y) * 0.75)
      return mix(paw, SKY, 0.35 * smooth(20, 58, Math.abs(x)) * smooth(-10, -90, y))
    }

    const footShade = (x, y) => mix(LIMB_DARK, LIMB, smooth(-112, -60, y))

    const PADS = [[0, -168, 30, 33]]

    function bakePads() {
      const path = new Path2D()
      PADS.forEach(([x, y, rx, ry]) => {
        path.moveTo(x + rx, y)
        path.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
      })
      return bake({ x: -56, y: -224, w: 112, h: 100 }, path, {
        shade: () => C.pad, direction: () => DOWN, length: 4, density: 0.1, contrast: 0.25, seed: 5,
        after: (ctx) => {
          ctx.strokeStyle = rgb(C.limbDark, 0.4)
          ctx.lineWidth = 3
          ctx.stroke(path)
        },
      })
    }

    /* One baked part per call, so app start-up can yield between them. The large ones can also bake in steps. */
    const recipes = {
      body: (run = bake) => run({ x: -284, y: -716, w: 568, h: 670 }, new Path2D(PATHS.body),
        { shade: bodyShade, direction: bodyFlow, length: 8, density: 0.42, width: 1.35, contrast: 1.15, seed: 11 }),
      leaf: () => bake({ x: -72, y: -226, w: 144, h: 230 }, new Path2D(PATHS.leaf),
        { shade: leafShade(0), direction: (x, y) => -DOWN + x * 0.016, length: 7, density: 0.5, width: 1.25, contrast: 0.8, seed: 23 }),
      leafLit: () => bake({ x: -72, y: -226, w: 144, h: 230 }, new Path2D(PATHS.leaf),
        { shade: leafShade(1), direction: (x, y) => -DOWN + x * 0.016, length: 7, density: 0.5, width: 1.25, contrast: 0.8, seed: 29 }),
      petal: () => bake({ x: -48, y: -114, w: 96, h: 118 }, new Path2D(PATHS.petal),
        { shade: petalShade, direction: (x) => -DOWN + x * 0.02, length: 6, density: 0.55, width: 1.2, contrast: 0.5, seed: 67 }),
      heart: () => bakeHeart(),
      arm: (run = bake) => run({ x: -70, y: -232, w: 136, h: 276 }, new Path2D(PATHS.arm),
        { shade: tinted('arm', armShade), direction: (x, y) => (y < -150 ? Math.atan2(y + 150, x) : DOWN - x * 0.022), length: 8.5, density: 0.42, width: 1.3, contrast: 0.85, seed: 31 }),
      foot: (run = bake) => run({ x: -226, y: -144, w: 200, h: 150 }, new Path2D(PATHS.foot),
        { shade: tinted('foot', footShade), direction: (x) => DOWN + (x + 130) * -0.004, length: 5.5, density: 0.5, width: 1.3, contrast: 0.85, seed: 41 }),
      brow: () => bake({ x: -40, y: -20, w: 80, h: 42 }, new Path2D(PATHS.brow),
        { shade: (x, y) => mix(...C.brow, smooth(-14, 10, y)), direction: () => 0.5, length: 4.5, density: 1, width: 1.1, seed: 53 }),
      pads: bakePads,
    }

    return { recipes, bodyShade }
  }

  /* Deep fur that fills the lower half of the welcome screen. */
  function bakeNight(width, height) {
    const path = new Path2D()
    path.rect(0, 0, width, height)
    const sprite = bake({ x: 0, y: 0, w: width, h: height }, path, {
      shade: (x, y) => mix(NIGHT.top, NIGHT.deep, smooth(0, height * 0.5, y)),
      direction: (x) => DOWN - ((x - width / 2) / width) * 1.2,
      length: 9, density: 0.26, width: 1, contrast: 0.6, seed: 61,
    }).full
    const ctx = sprite.canvas.getContext('2d')
    ctx.globalCompositeOperation = 'destination-in'
    const fade = ctx.createLinearGradient(0, 0, 0, height * 0.5)
    fade.addColorStop(0, 'rgba(0,0,0,0)')
    fade.addColorStop(0.55, 'rgba(0,0,0,.72)')
    fade.addColorStop(1, 'rgba(0,0,0,1)')
    ctx.fillStyle = fade
    ctx.fillRect(-60, -60, width + 120, height + 120)
    return sprite
  }

  root.Coco = { ...root.Coco, parts: { create, bakeNight, ORANGE } }
})(window)
