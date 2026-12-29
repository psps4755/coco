/* City views close to home: Busan, Jeju, Fukuoka, Osaka, Sapporo. Drawn in ticket units; Coco stands in front, from x 150 to 280. */
(function (root) {
  const { ink } = root.Coco

  /* Gwangan Bridge over the sea. */
  function busan(ctx) {
    const p = ink.pen(ctx, 3)
    p.curve('M112,170 C126,146 146,150 160,156 C182,132 214,128 236,146 C250,138 266,140 280,148 V190 H112 Z', 'rgba(96,132,128,.28)', 0.6, 0.5)
    ctx.fillStyle = ink.gradient(ctx, 0, 166, 0, 228, [[0, 'rgba(92,168,208,.6)'], [1, 'rgba(60,130,184,.75)']])
    ctx.fillRect(27, 176, 253, 52)
    p.waves(120, 276, 184, 226)
    const deck = (x) => 158 - (x - 112) * 0.03
    ;[172, 300].forEach((x) => {
      ;[-6, 6].forEach((dx) => p.box(x + dx - 2, 46, 4, 142, 'rgba(120,146,178,.75)', 0.7))
      ;[58, 82, 106, 132].forEach((y) => p.box(x - 4, y, 8, 4, 'rgba(160,180,204,.9)', 0.6))
      p.box(x - 12, 184, 24, 9, 'rgba(150,164,184,.95)', 0.8)
    })
    const cable = (x) => (x <= 172 ? 50 + (172 - x) * 1.62 : 50 + 86 * (1 - ((x - 236) / 64) ** 2))
    for (let x = 114; x < 280; x += 4) {
      p.line(x, cable(x), x + 4, cable(x + 4), 1.1, 0.95)
      if (cable(x) < deck(x) - 3) p.line(x, cable(x), x, deck(x), 0.4, 0.6)
    }
    p.shape([[110, deck(110)], [280, deck(280)], [280, deck(280) + 9], [110, deck(110) + 9]], 'rgba(176,196,218,.95)', 0.9)
    for (let x = 112; x < 280; x += 7) { p.line(x, deck(x), x + 3.5, deck(x) + 9, 0.45, 0.7); p.line(x + 3.5, deck(x) + 9, x + 7, deck(x), 0.45, 0.7) }
  }

  /* A stone grandfather, Hallasan and the canola fields. */
  function jeju(ctx) {
    const p = ink.pen(ctx, 5)
    p.curve('M108,206 C140,176 160,132 182,100 C188,90 196,92 202,97 C208,102 216,100 222,92 C230,88 238,102 246,112 C258,130 268,142 282,150 V228 H108 Z',
      ink.gradient(ctx, 0, 90, 0, 214, [[0, 'rgba(90,128,140,.62)'], [1, 'rgba(126,170,130,.4)']]), 0.9)
    p.curve('M182,101 C188,91 196,93 202,98 C208,103 216,101 222,93 C226,98 228,106 234,110 C222,106 214,116 206,110 C198,116 192,108 176,114 Z', 'rgba(255,255,255,.75)', 0.5, 0.6)
    for (let i = 0; i < 26; i += 1) { const x = 160 + p.roll() * 110; const y = 122 + p.roll() * 60; p.line(x, y, x - 5 - p.roll() * 6, y + 9, 0.4, 0.4) }
    ctx.fillStyle = 'rgba(150,190,96,.9)'
    ctx.fillRect(27, 204, 253, 24)
    const stone = 'rgba(124,130,142,.95)'
    p.curve('M131,216 C127,190 131,172 138,168 H160 C167,172 171,190 167,216 Z', stone, 1)
    p.curve('M137,170 C132,158 134,142 149,142 C164,142 166,158 161,170 C155,174 143,174 137,170 Z', stone, 1)
    p.curve('M130,147 C132,136 140,128 149,128 C158,128 166,136 168,147 C156,150 142,150 130,147 Z', 'rgba(96,102,116,.95)', 1)
    ;[143, 155].forEach((x) => { p.dot(x, 156, 3.1, 'rgba(228,232,238,.9)', 0.8); p.dot(x, 156, 1.1, ink.ink(0.9)) })
    p.curve('M149,157 C146,162 146,165 149,165 C152,165 152,162 149,157 M144,169 H154', null, 0.9)
    p.curve('M134,186 C140,182 148,184 153,188 M164,196 C158,193 150,194 145,199', null, 1.1)
    for (let i = 0; i < 120; i += 1) p.dot(30 + p.roll() * 248, 203 + p.roll() * 22, 1.3 + p.roll(), ['#f4c22c', '#ffdf57', '#e8a81a'][i % 3])
  }

  /* Fukuoka Tower on the beach. */
  function fukuoka(ctx) {
    const p = ink.pen(ctx, 9)
    ctx.fillStyle = 'rgba(110,172,206,.5)'
    ctx.fillRect(27, 186, 253, 42)
    p.waves(124, 276, 192, 226)
    ;[[132, 24, 10], [146, 34, 11], [232, 40, 13], [250, 30, 12], [264, 46, 14]].forEach(([x, h, w], i) => {
      p.box(x, 190 - h, w, h, `rgba(${i % 2 ? '206,214,226' : '226,216,204'},.9)`, 0.6)
      p.windows(x + 1, 192 - h, w - 2, h - 4, 3, Math.round(h / 6), { size: [1.3, 2.2], alpha: 0.45 })
    })
    const half = (y) => 7 + (y - 66) * 0.062
    p.shape([[180 - half(66), 66], [180, 58], [180, 190], [180 - half(190), 190]], 'rgba(122,178,214,.85)', 0.9)
    p.shape([[180, 58], [180 + half(66), 66], [180 + half(190), 190], [180, 190]], 'rgba(74,122,172,.85)', 0.9)
    for (let y = 72; y < 190; y += 6) { p.line(180 - half(y), y, 180, y - 3, 0.45, 0.7); p.line(180, y - 3, 180 + half(y), y, 0.45, 0.7) }
    ;[-0.55, 0.55].forEach((k) => p.line(180 + k * half(66), 63, 180 + k * half(190), 190, 0.4, 0.55))
    p.box(171, 108, 18, 7, 'rgba(236,240,246,.95)', 0.8)
    p.line(180, 58, 180, 28, 1.4, 1)
    ;[50, 43, 36].forEach((y) => p.line(177, y, 183, y, 0.8, 0.9))
    for (let x = 126; x < 276; x += 9) p.dot(x + p.roll() * 4, 191 + p.roll() * 3, 4.5 + p.roll() * 2, 'rgba(96,140,98,.85)', 0.5)
  }

  /* One castle floor: a white wall under a curved roof. */
  function castleFloor(p, x, top, half, height) {
    p.box(x - half * 0.78, top, half * 1.56, height, 'rgba(250,247,238,.98)', 0.7)
    p.windows(x - half * 0.7, top + height * 0.34, half * 1.4, height * 0.5, Math.max(3, Math.round(half / 5)), 1, { size: [2.2, height * 0.32], alpha: 0.7 })
    p.curve(`M${x - half - 4},${top + 3} C${x - half * 0.8},${top - 1} ${x - half * 0.66},${top - 6} ${x - half * 0.56},${top - 11} H${x + half * 0.56} C${x + half * 0.66},${top - 6} ${x + half * 0.8},${top - 1} ${x + half + 4},${top + 3} C${x + half * 0.5},${top + 1} ${x - half * 0.5},${top + 1} ${x - half - 4},${top + 3} Z`, 'rgba(64,132,122,.88)', 0.9)
    for (let k = -4; k <= 4; k += 1) p.line(x + (k * half) / 8, top - 11, x + (k * half) / 4.6, top + 1, 0.35, 0.55)
  }

  function osaka(ctx) {
    const p = ink.pen(ctx, 13)
    p.shape([[138, 176], [222, 176], [236, 216], [124, 216]], 'rgba(178,174,166,.95)', 1)
    for (let y = 183; y < 216; y += 8) for (let x = 130 + (y % 3) * 4; x < 232; x += 11) p.line(x, y, x + 9, y + p.roll() * 2, 0.5, 0.5)
    ;[[162, 40, 14], [140, 33, 13], [118, 26, 13], [97, 20, 12]].forEach(([top, half, height]) => castleFloor(p, 180, top, half, height))
    p.shape([[166, 88], [194, 88], [189, 74], [171, 74]], 'rgba(64,132,122,.9)', 0.9)
    p.shape([[172, 86], [180, 74], [188, 86]], 'rgba(250,247,238,.98)', 0.7)
    ;[[171, -1], [189, 1]].forEach(([x, side]) => p.curve(`M${x},74 c${side * 1},-5 ${side * 5},-6 ${side * 4},-11 c${side * 4},4 ${side * 1},10 ${side * -1},11 Z`, '#e3b23c', 0.7))
    for (let i = 0; i < 30; i += 1) p.dot(120 + p.roll() * 158, 209 + p.roll() * 14, 5 + p.roll() * 3, ['rgba(244,176,196,.9)', 'rgba(250,204,216,.95)', 'rgba(232,150,178,.8)'][i % 3])
  }

  function pine(p, x, ground, h) {
    p.box(x - 1.5, ground - 5, 3, 6, 'rgba(110,84,66,.9)', 0.4)
    ;[0, 0.28, 0.54].forEach((lift, i) => {
      const [half, base] = [h * (0.26 - i * 0.055), ground - 4 - h * lift]
      p.shape([[x - half, base], [x, base - h * 0.44], [x + half, base]], 'rgba(70,116,104,.92)', 0.6)
      p.shape([[x - half * 0.5, base - h * 0.22], [x, base - h * 0.44], [x + half * 0.5, base - h * 0.22], [x + half * 0.1, base - h * 0.17]], 'rgba(255,255,255,.95)', 0)
    })
  }

  /* The old clock tower in the snow. */
  function sapporo(ctx) {
    const p = ink.pen(ctx, 17)
    const [wall, roof, snow] = ['rgba(248,246,240,.98)', 'rgba(176,66,58,.92)', '#ffffff']
    p.shape([[150, 160], [280, 160], [280, 218], [150, 218]], wall, 0.9)
    for (let y = 165; y < 216; y += 5) p.line(150, y, 280, y, 0.3, 0.35)
    p.shape([[142, 162], [160, 132], [280, 132], [280, 162]], roof, 0.9)
    p.shape([[146, 154], [160, 131], [280, 131], [280, 142], [166, 142], [158, 154]], snow, 0.6)
    p.box(167, 86, 30, 48, wall, 0.9)
    for (let y = 91; y < 134; y += 5) p.line(167, y, 197, y, 0.3, 0.35)
    p.shape([[161, 88], [182, 58], [203, 88]], roof, 0.9)
    p.shape([[166, 80], [182, 57], [198, 80], [190, 77], [182, 81], [174, 77]], snow, 0.6)
    p.line(182, 58, 182, 38, 1.1, 1)
    p.line(177, 45, 187, 45, 0.9, 1)
    p.dot(182, 105, 11, '#fffdf4', 1.3)
    for (let i = 0; i < 12; i += 1) p.dot(182 + Math.sin(i * Math.PI / 6) * 8.6, 105 - Math.cos(i * Math.PI / 6) * 8.6, 0.7, ink.ink(0.9))
    p.line(182, 105, 182, 98, 1.3, 1)
    p.line(182, 105, 187, 108, 1.3, 1)
    p.windows(154, 172, 126, 28, 8, 1, { size: [6, 16], color: 'rgba(90,124,160,.6)' })
    pine(p, 141, 218, 62)
    p.curve('M27,216 C80,206 130,212 170,214 C210,208 250,212 280,208 V228 H27 Z', '#f2f7fd', 0.7, 0.4)
    for (let i = 0; i < 46; i += 1) p.dot(130 + p.roll() * 148, 24 + p.roll() * 180, 0.9 + p.roll() * 1.3, 'rgba(150,184,222,.75)')
  }

  root.Coco = { ...root.Coco, views: { ...root.Coco.views, busan, jeju, fukuoka, osaka, sapporo } }
})(window)
