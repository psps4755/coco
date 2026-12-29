/* City views of Asia: Da Nang, Taipei, Bangkok, Phu Quoc, Singapore. Drawn in ticket units, like views-near.js. */
(function (root) {
  const { ink } = root.Coco

  /* The Dragon Bridge: a golden dragon rolling along the road over the Han River. */
  const SPINE = [[292, 150], [272, 112], [250, 86], [230, 104], [212, 128], [196, 100], [180, 74], [166, 86], [158, 112]]
  function spineAt(t) {
    const at = t * (SPINE.length - 1)
    const i = Math.min(SPINE.length - 2, Math.floor(at))
    const u = at - i
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => SPINE[Math.min(SPINE.length - 1, Math.max(0, i + k))])
    const blend = (n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * u * u + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * u ** 3)
    return [blend(0), blend(1)]
  }
  function dragonBody(p) {
    const steps = Array.from({ length: 71 }, (_, i) => i / 70)
    const sides = steps.map((t) => {
      const [[x, y], [nx, ny]] = [spineAt(Math.max(0, t - 0.01)), spineAt(Math.min(1, t + 0.01))]
      const long = Math.hypot(nx - x, ny - y) || 1
      const [ox, oy] = [-(ny - y) / long, (nx - x) / long]
      const [cx, cy] = spineAt(t)
      return { left: [cx + ox * 6.6, cy + oy * 6.6], right: [cx - ox * 6.6, cy - oy * 6.6], fin: [cx + ox * 12.5, cy + oy * 12.5], out: [cx - ox * 12.5, cy - oy * 12.5] }
    })
    sides.forEach((s, i) => { if (i % 4 === 2 && i < 68) p.shape([sides[i - 1].right, s.out, sides[i + 1].right], 'rgba(226,112,44,.92)', 0.6) })
    p.shape([...sides.map((s) => s.left), ...sides.map((s) => s.right).reverse()], 'rgba(242,190,70,.98)', 0.9)
    sides.forEach((s, i) => { if (i % 2) p.line(...s.left, ...s.right, 0.5, 0.6) })
  }
  function dragonHead(p) {
    p.curve('M170,104 C174,112 170,124 162,128 C154,132 146,130 138,134 C142,126 146,124 150,122 C144,122 139,122 134,125 C134,114 142,106 152,104 C158,98 166,98 170,104 Z', '#f2be46', 1)
    p.curve('M168,102 C174,94 182,94 186,88 C186,98 178,106 170,108 M160,100 C162,92 168,88 170,82 C174,92 168,100 164,102', '#e2702c', 0.8)
    p.dot(155, 111, 2.8, '#fff', 0.8)
    p.dot(154.4, 111.3, 1.2, ink.ink(1))
    p.curve('M138,119 C132,114 130,108 133,103 M136,121 C130,120 127,116 126,112', null, 0.8)
  }
  function danang(ctx) {
    const p = ink.pen(ctx, 21)
    p.curve('M112,172 C130,150 150,158 166,164 C190,140 230,142 250,158 C262,150 274,152 282,158 V190 H112 Z', 'rgba(110,150,120,.3)', 0.6, 0.45)
    ctx.fillStyle = 'rgba(96,168,190,.55)'
    ctx.fillRect(27, 184, 253, 44)
    p.waves(120, 276, 194, 226)
    dragonBody(p)
    p.box(112, 168, 170, 8, 'rgba(206,212,222,.98)', 0.9)
    for (let x = 116; x < 280; x += 8) p.line(x, 168, x, 164, 0.6, 0.8)
    p.line(112, 164, 280, 164, 0.6, 0.8)
    ;[140, 196, 252].forEach((x) => p.shape([[x - 8, 176], [x + 8, 176], [x + 5, 198], [x - 5, 198]], 'rgba(190,198,210,.98)', 0.8))
    dragonHead(p)
  }

  /* Taipei 101: eight flared boxes on a tapering foot. */
  function taipei(ctx) {
    const p = ink.pen(ctx, 23)
    p.curve('M112,206 C140,176 160,182 180,176 C210,150 246,164 282,150 V228 H112 Z', 'rgba(104,150,128,.35)', 0.6, 0.45)
    ;[[134, 26, 12], [147, 38, 11], [226, 44, 14], [242, 32, 13], [257, 52, 14], [271, 38, 12]].forEach(([x, h, w], i) => {
      p.box(x, 214 - h, w, h, `rgba(${i % 2 ? '200,212,220' : '226,220,206'},.95)`, 0.6)
      p.windows(x + 1, 216 - h, w - 2, h - 5, 3, Math.round(h / 6), { size: [1.4, 2.2], alpha: 0.45 })
    })
    const x = 184
    p.shape([[x - 13, 170], [x + 13, 170], [x + 20, 218], [x - 20, 218]], 'rgba(126,186,178,.95)', 0.9)
    for (let i = 0; i < 8; i += 1) {
      const top = 74 + i * 12
      p.shape([[x - 13.5, top], [x + 13.5, top], [x + 10, top + 12], [x - 10, top + 12]], 'rgba(134,198,188,.97)', 0.9)
      p.shape([[x + 1, top], [x + 13.5, top], [x + 10, top + 12], [x + 1, top + 12]], 'rgba(62,128,124,.4)', 0)
      ;[-7, -2.5, 2.5, 7].forEach((dx) => p.line(x + dx, top + 1, x + dx * 0.8, top + 11, 0.4, 0.6))
      p.dot(x, top + 2.6, 1.7, '#f0c45a', 0.5)
    }
    p.shape([[x - 9, 74], [x + 9, 74], [x + 7, 64], [x - 7, 64]], 'rgba(134,198,188,.97)', 0.8)
    p.shape([[x - 5, 64], [x + 5, 64], [x + 3.4, 52], [x - 3.4, 52]], 'rgba(160,212,202,.97)', 0.8)
    p.line(x, 52, x, 26, 1.5, 1)
    for (let c = 116; c < 280; c += 10) p.dot(c, 218 + p.roll() * 3, 5.5 + p.roll() * 2, 'rgba(98,146,104,.9)', 0.5)
  }

  /* Half width of a Khmer-style tower at height t (0 foot, 1 tip). */
  const prangHalf = (t) => 0.05 + 0.3 * (1 - t) ** 1.9 + 0.045 * Math.sin(Math.min(1, t * 1.25) * Math.PI)
  function prang(p, x, ground, h) {
    const rows = Math.max(9, Math.round(h / 7))
    for (let i = 0; i < rows; i += 1) {
      const [low, high] = [i / rows, (i + 1) / rows]
      const [wide, narrow] = [prangHalf(low) * h * 0.72, prangHalf(high) * h * 0.72]
      const [y, top] = [ground - low * h * 0.86, ground - high * h * 0.86]
      p.shape([[x - wide, y], [x - wide * 0.96, y - (y - top) * 0.4], [x - narrow, top], [x + narrow, top], [x + wide * 0.96, y - (y - top) * 0.4], [x + wide, y]], i % 2 ? 'rgba(244,226,186,.98)' : 'rgba(232,206,152,.98)', 0.7)
      p.line(x - wide * 0.96, y - (y - top) * 0.4, x + wide * 0.96, y - (y - top) * 0.4, 0.5, 0.6)
      const beads = Math.max(2, Math.round(wide / 3))
      for (let b = 0; b <= beads; b += 1) p.dot(x - wide * 0.82 + (1.64 * wide * b) / beads, y - (y - top) * 0.2, 0.9, ['#c25a4a', '#4a8f7c', '#d99a2c'][(b + i) % 3])
    }
    const tip = ground - h * 0.86
    p.curve(`M${x - 3},${tip} L${x},${tip - h * 0.14} L${x + 3},${tip} Z`, '#e0a82e', 0.8)
  }

  /* Wat Arun, the temple of dawn, on the river. */
  function bangkok(ctx) {
    const p = ink.pen(ctx, 27)
    p.dot(222, 92, 20, 'rgba(250,176,92,.55)')
    prang(p, 236, 212, 104)
    prang(p, 144, 212, 74)
    prang(p, 184, 214, 184)
    p.box(124, 204, 158, 12, 'rgba(240,226,196,.98)', 0.8)
    p.windows(126, 205, 154, 10, 17, 1, { size: [4, 6], color: 'rgba(170,96,60,.55)' })
    ctx.fillStyle = 'rgba(112,170,186,.75)'
    ctx.fillRect(27, 216, 253, 12)
    p.waves(116, 276, 220, 228)
  }

  function palm(p, points, crown, size) {
    points.slice(1).forEach(([x, y], i) => {
      const [px, py] = points[i]
      const [w, v] = [3.4 - i * 0.28, 3.2 - i * 0.28]
      p.shape([[px - w, py], [px + w, py], [x + v, y], [x - v, y]], 'rgba(170,124,82,.98)', 0.7)
    })
    const [cx, cy] = crown
    ;[[-1, -0.5], [-0.98, 0.18], [-0.6, 0.72], [0.1, -1], [0.72, 0.68], [1, 0.12], [0.94, -0.52], [-0.5, -0.92]].forEach(([dx, dy], i) => {
      const [ex, ey] = [cx + dx * size, cy + dy * size * 0.62 + size * 0.2]
      const [mx, my] = [cx + dx * size * 0.5, cy + dy * size * 0.6 - size * 0.22]
      p.curve(`M${cx},${cy} Q${mx},${my - 3} ${ex},${ey} Q${mx},${my + 6} ${cx},${cy} Z`, i % 2 ? 'rgba(72,150,104,.98)' : 'rgba(104,176,112,.98)', 0.8)
      p.line(cx, cy, (mx + ex) / 2, (my + ey) / 2 + 1, 0.4, 0.6)
    })
    ;[[-3, 3], [3, 4], [0, 6]].forEach(([dx, dy]) => p.dot(cx + dx, cy + dy, 2.7, '#a8743c', 0.6))
  }

  /* Sunset, islands and the long cable car over the sea. */
  function phuquoc(ctx) {
    const p = ink.pen(ctx, 31)
    ctx.fillStyle = ink.gradient(ctx, 0, 60, 0, 160, [[0, 'rgba(255,196,120,0)'], [1, 'rgba(255,156,108,.5)']])
    ctx.fillRect(112, 60, 168, 100)
    p.dot(226, 104, 25, 'rgba(250,136,74,.9)', 0.6)
    ctx.fillStyle = ink.gradient(ctx, 0, 158, 0, 228, [[0, 'rgba(94,196,196,.85)'], [1, 'rgba(38,150,164,.9)']])
    ctx.fillRect(27, 158, 253, 70)
    p.waves(112, 276, 166, 204)
    p.curve('M238,160 C246,140 262,136 282,142 V162 Z', 'rgba(74,128,104,.9)', 0.8)
    p.curve('M130,160 C134,150 146,148 156,160 Z', 'rgba(74,128,104,.75)', 0.7)
    p.curve('M196,66 C220,82 250,88 282,82', null, 0.9)
    ;[[216, 77], [262, 85]].forEach(([x, y]) => { p.line(x, y, x, y + 5, 0.8, 1); p.box(x - 6, y + 5, 12, 9, '#e8554c', 0.8); p.box(x - 4.5, y + 6.5, 9, 3.5, 'rgba(226,246,252,.95)', 0.4) })
    p.curve('M27,222 C80,200 130,198 176,206 C214,212 250,210 280,214 V228 H27 Z', 'rgba(248,226,178,.98)', 0.7, 0.6)
    palm(p, [[140, 210], [143, 186], [149, 160], [158, 132], [169, 104], [180, 78]], [181, 74], 30)
    palm(p, [[152, 210], [148, 196], [143, 180], [137, 166]], [136, 162], 17)
  }

  /* Marina Bay Sands: three towers with a ship on top. */
  function singapore(ctx) {
    const p = ink.pen(ctx, 37)
    ;[[128, 30, 12], [140, 44, 11], [262, 60, 18]].forEach(([x, h, w]) => { p.box(x, 204 - h, w, h, 'rgba(214,208,224,.95)', 0.6); p.windows(x + 1, 206 - h, w - 2, h - 5, 3, Math.round(h / 6), { size: [1.4, 2.3], alpha: 0.4 }) })
    ;[168, 204, 240].forEach((x) => {
      p.shape([[x - 9, 88], [x + 2, 88], [x - 2, 206], [x - 17, 206]], 'rgba(150,190,216,.97)', 0.9)
      p.shape([[x + 2, 88], [x + 10, 88], [x + 13, 206], [x - 2, 206]], 'rgba(92,136,178,.9)', 0.9)
      for (let y = 93; y < 206; y += 4.6) { const k = (y - 88) / 118; p.line(x - 9 - 8 * k, y, x + 10 + 3 * k, y, 0.4, 0.55) }
    })
    p.curve('M150,78 C158,74 240,72 268,70 C266,82 256,88 246,88 H164 C156,88 152,84 150,78 Z', 'rgba(244,240,232,.99)', 1)
    p.line(154, 81.5, 262, 78, 0.5, 0.6)
    for (let x = 158; x < 262; x += 8) { const top = 75.5 - (x - 158) * 0.035; p.line(x, top, x, top - 3, 0.7, 0.8); p.dot(x, top - 5, 3, 'rgba(88,152,96,.95)', 0.5) }
    ctx.fillStyle = 'rgba(104,166,204,.75)'
    ctx.fillRect(27, 204, 253, 24)
    p.waves(116, 276, 209, 228)
    for (let i = 0; i < 6; i += 1) {
      const a = Math.PI * (1.08 + i * 0.168)
      p.curve(`M145,206 Q${145 + Math.cos(a) * 9 - 3},${206 + Math.sin(a) * 14} ${145 + Math.cos(a) * 17},${206 + Math.sin(a) * 22} Q${145 + Math.cos(a) * 11 + 3},${206 + Math.sin(a) * 9} 145,206 Z`, 'rgba(252,248,240,.98)', 0.8)
    }
  }

  root.Coco = { ...root.Coco, views: { ...root.Coco.views, danang, taipei, bangkok, phuquoc, singapore } }
})(window)
