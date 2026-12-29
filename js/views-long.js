/* The long flights: Sydney, London, Cairo and Reykjavik. Drawn in ticket units, like views-near.js. */
(function (root) {
  const { ink } = root.Coco

  /* One sail of the opera house, leaning left or right. */
  function sail(p, x, ground, w, h, lean) {
    p.curve(`M${x},${ground} C${x + lean * w * 0.1},${ground - h * 0.6} ${x + lean * w * 0.5},${ground - h * 0.95} ${x + lean * w},${ground - h} C${x + lean * w * 1.02},${ground - h * 0.6} ${x + lean * w * 0.98},${ground - h * 0.3} ${x + lean * w * 0.86},${ground} Z`, 'rgba(254,251,243,.99)', 1)
    ;[0.24, 0.44, 0.64].forEach((k) => p.curve(`M${x + lean * w * k},${ground} C${x + lean * w * (k + 0.12)},${ground - h * 0.5} ${x + lean * w * (k + 0.34)},${ground - h * 0.8} ${x + lean * w},${ground - h}`, null, 0.45, 0.5))
  }

  /* The opera house in front of the harbour bridge. */
  function sydney(ctx) {
    const p = ink.pen(ctx, 47)
    ctx.fillStyle = ink.gradient(ctx, 0, 170, 0, 228, [[0, 'rgba(120,190,222,.7)'], [1, 'rgba(56,128,184,.85)']])
    ctx.fillRect(27, 178, 253, 50)
    p.waves(116, 276, 186, 226)
    const deck = 150
    const top = (x) => 66 + ((x - 206) / 94) ** 2 * 82
    const low = (x) => 80 + ((x - 206) / 94) ** 2 * 92
    for (let x = 114; x < 280; x += 6) {
      p.line(x, top(x), x + 6, top(x + 6), 1.2, 0.95)
      if (low(x) < deck + 14) p.line(x, low(x), x + 6, low(x + 6), 1, 0.9)
      p.line(x, top(x), x, Math.min(low(x), deck + 14), 0.5, 0.7)
      p.line(x, top(x), x + 6, Math.min(low(x + 6), deck + 14), 0.4, 0.6)
      if (low(x) < deck) p.line(x, low(x), x, deck, 0.45, 0.6)
    }
    p.box(108, deck, 174, 5, 'rgba(150,168,190,.98)', 0.8)
    ;[118, 268].forEach((x) => { p.box(x - 6, 132, 13, 52, 'rgba(232,218,192,.98)', 0.8); p.box(x - 8, 128, 17, 5, 'rgba(214,196,164,.98)', 0.7) })
    p.box(110, 202, 170, 12, 'rgba(214,176,146,.98)', 0.8)
    p.windows(112, 203, 166, 10, 26, 1, { size: [2, 5], alpha: 0.35 })
    sail(p, 118, 202, 22, 38, 1)
    sail(p, 130, 202, 30, 62, 1)
    sail(p, 150, 202, 36, 84, 1)
    sail(p, 262, 202, 26, 52, -1)
    sail(p, 246, 202, 30, 70, -1)
  }

  /* The clock tower at Westminster, with the big wheel behind it. */
  function london(ctx) {
    const p = ink.pen(ctx, 53)
    const [wx, wy, r] = [234, 122, 50]
    ctx.strokeStyle = ink.ink(0.75)
    ;[[r, 1.5], [r - 4, 0.6]].forEach(([size, w]) => { ctx.lineWidth = w; ctx.beginPath(); ctx.arc(wx, wy, size, 0, Math.PI * 2); ctx.stroke() })
    for (let i = 0; i < 24; i += 1) {
      const a = (i * Math.PI) / 12
      p.line(wx, wy, wx + Math.cos(a) * (r - 4), wy + Math.sin(a) * (r - 4), 0.35, 0.5)
      p.dot(wx + Math.cos(a) * (r + 3), wy + Math.sin(a) * (r + 3), 2.5, 'rgba(206,226,242,.98)', 0.6)
    }
    ;[-18, 18].forEach((dx) => p.line(wx, wy, wx + dx * 1.6, 214, 1.6, 0.8))
    const stone = 'rgba(236,216,170,.99)'
    p.box(112, 176, 58, 40, stone, 0.8)
    for (let x = 114; x < 168; x += 9) { p.windows(x, 180, 7, 32, 2, 3, { size: [1.6, 6], alpha: 0.55 }); p.shape([[x, 176], [x + 2, 168], [x + 4, 176]], stone, 0.6) }
    ctx.save()
    ctx.translate(-9, 32) // clear of the city's name
    p.box(150, 84, 27, 132, stone, 1)
    for (let x = 153.4; x < 176; x += 4.6) p.line(x, 112, x, 214, 0.5, 0.55)
    for (let y = 122; y < 214; y += 13) { p.line(150, y, 177, y, 0.6, 0.7); p.windows(151, y + 1, 25, 11, 5, 1, { size: [1.7, 6.5], alpha: 0.5 }) }
    p.box(147.5, 80, 32, 29, 'rgba(244,228,188,.99)', 1)
    p.dot(163.5, 94.5, 11.6, '#fffdf4', 1.2)
    for (let i = 0; i < 12; i += 1) { const a = (i * Math.PI) / 6; p.line(163.5 + Math.cos(a) * 8.6, 94.5 + Math.sin(a) * 8.6, 163.5 + Math.cos(a) * 10.4, 94.5 + Math.sin(a) * 10.4, 0.7, 0.9) }
    p.line(163.5, 94.5, 157.6, 91.4, 1.3, 1) // ten o'clock
    p.line(163.5, 94.5, 163.5, 86.4, 1, 1)
    p.box(150, 70, 27, 10, stone, 0.8)
    p.windows(151, 71, 25, 9, 6, 1, { size: [1.8, 5.4], alpha: 0.65 })
    p.shape([[147, 70], [180, 70], [170, 52], [157, 52]], 'rgba(84,106,128,.98)', 0.9)
    p.box(157.5, 45, 12, 7, 'rgba(240,214,140,.99)', 0.7)
    p.shape([[156, 45], [171, 45], [163.5, 24]], 'rgba(84,106,128,.98)', 0.9)
    p.line(163.5, 24, 163.5, 17, 0.9, 1)
    ctx.restore()
    ctx.fillStyle = 'rgba(116,156,178,.8)'
    ctx.fillRect(27, 215, 253, 13)
    p.waves(116, 276, 219, 228)
  }

  function pyramid(p, x, ground, half, height, seed) {
    const top = ground - height
    p.shape([[x - half, ground], [x, top], [x + half * 0.34, ground]], 'rgba(240,206,140,.99)', 0.9)
    p.shape([[x, top], [x + half, ground], [x + half * 0.34, ground]], 'rgba(206,158,92,.99)', 0.9)
    for (let y = top + 6; y < ground; y += 5) {
      const k = (y - top) / height
      p.line(x - half * k, y, x + half * 0.34 * k, y + 1, 0.4, 0.45)
      p.line(x + half * 0.34 * k, y + 1, x + half * k, y, 0.4, 0.5)
      for (let i = 0; i < 5 * k; i += 1) { const at = x - half * k + ((i * 13.7 + seed + y) % (half * 1.3 * k)); p.line(at, y, at, y + 5, 0.35, 0.35) }
    }
  }

  /* The pyramids and the sphinx under a low sun. */
  function cairo(ctx) {
    const p = ink.pen(ctx, 59)
    p.dot(142, 72, 17, 'rgba(250,176,84,.85)', 0.6)
    ctx.fillStyle = ink.gradient(ctx, 0, 110, 0, 210, [[0, 'rgba(252,206,140,0)'], [1, 'rgba(250,196,120,.6)']])
    ctx.fillRect(112, 110, 168, 100)
    pyramid(p, 262, 204, 48, 84, 3)
    pyramid(p, 196, 206, 92, 164, 7)
    p.curve('M27,214 C90,198 150,200 200,204 C240,206 262,202 280,200 V228 H27 Z', 'rgba(238,204,142,.99)', 0.7, 0.6)
    const stone = 'rgba(222,178,112,.99)'
    p.curve('M112,216 C112,202 124,196 144,196 H172 C184,196 188,206 188,216 Z', stone, 0.9)
    p.box(106, 210, 46, 8, stone, 0.9)
    p.curve('M124,200 C120,184 122,166 128,158 C132,152 150,152 154,158 C160,166 162,184 158,200 C150,206 132,206 124,200 Z', 'rgba(234,194,128,.99)', 1)
    ;[164, 170, 176, 182, 188, 194].forEach((y) => { p.line(124, y, 130, y + 1, 0.8, 0.8); p.line(152, y + 1, 158, y, 0.8, 0.8) })
    p.curve('M131,164 C131,156 151,156 151,164 C152,176 149,188 141,188 C133,188 130,176 131,164 Z', 'rgba(246,212,152,.99)', 0.9)
    ;[136, 146].forEach((x) => p.curve(`M${x - 2.6},170 Q${x},167.6 ${x + 2.6},170 Q${x},172 ${x - 2.6},170 Z`, ink.ink(0.85), 0.5))
    p.curve('M141,171 L139.6,177 H142.6 M137.4,181.4 Q141,183 144.6,181.4', null, 0.8)
    for (let i = 0; i < 40; i += 1) p.dot(118 + p.roll() * 160, 214 + p.roll() * 12, 0.5, 'rgba(150,100,40,.6)')
  }

  /* Hallgrimskirkja: steps of basalt columns rising to the spire, under the northern lights. */
  function iceland(ctx) {
    const p = ink.pen(ctx, 61)
    ;[[118, 70, '96,214,170'], [200, 48, '126,140,232'], [150, 34, '96,214,170']].forEach(([x, y, tone], j) => {
      for (let i = 0; i < 26; i += 1) {
        const at = x + i * 3.6
        const foot = y + 34 + Math.sin(i * 0.42 + j * 2) * 9
        ctx.fillStyle = ink.gradient(ctx, 0, foot - 46, 0, foot, [[0, `rgba(${tone},0)`], [0.86, `rgba(${tone},.42)`], [1, `rgba(${tone},0)`]])
        ctx.fillRect(at, foot - 46, 3.8, 46)
      }
    })
    p.curve('M108,204 L132,166 L146,178 L168,148 L190,176 L214,152 L240,176 L262,158 L282,180 V206 H108 Z', 'rgba(126,152,190,.75)', 0.8)
    ;['M132,166 L125,177 L131,175 L136,180 L140,173 Z', 'M168,148 L158,161 L166,159 L172,165 L179,162 Z', 'M214,152 L205,161 L213,160 L219,165 L226,162 Z', 'M262,158 L253,165 L261,165 L268,169 L272,166 Z'].forEach((d) => p.curve(d, 'rgba(255,255,255,.95)', 0.5, 0.6))
    const cx = 178
    for (let i = 11; i >= 1; i -= 1) {
      const x = 11 + i * 5
      const top = 108 + (1 - (1 - i / 12) ** 2) * 96
      ;[-1, 1].forEach((side) => p.box(side < 0 ? cx - x : cx + x - 5, top, 5, 212 - top, `rgba(${i % 2 ? '226,230,238' : '206,214,228'},.99)`, 0.7))
    }
    p.box(cx - 11, 72, 22, 140, 'rgba(238,240,246,.99)', 0.9)
    ;[-6.6, -2.2, 2.2, 6.6].forEach((dx) => p.line(cx + dx, 74, cx + dx, 160, 0.6, 0.6))
    ;[-8, 0].forEach((dx) => p.box(cx + dx + 0.5, 80, 7, 18, 'rgba(92,116,156,.75)', 0.7))
    p.shape([[cx - 11, 72], [cx - 6, 58], [cx - 6, 72]], 'rgba(222,226,236,.99)', 0.7)
    p.shape([[cx + 11, 72], [cx + 6, 58], [cx + 6, 72]], 'rgba(222,226,236,.99)', 0.7)
    p.box(cx - 6, 52, 12, 20, 'rgba(238,240,246,.99)', 0.8)
    p.shape([[cx - 6, 52], [cx + 6, 52], [cx, 30]], 'rgba(214,220,232,.99)', 0.8)
    p.line(cx, 30, cx, 19, 1.1, 1)
    p.line(cx - 3, 23, cx + 3, 23, 1.1, 1)
    ;[[118, '#d9574c'], [134, '#f0b93e'], [226, '#3f8fb4'], [242, '#d9574c'], [258, '#4a9f78']].forEach(([x, color]) => {
      p.box(x, 202, 15, 16, 'rgba(252,248,240,.99)', 0.8)
      p.shape([[x - 1.6, 202], [x + 7.5, 192], [x + 16.6, 202]], color, 0.8)
      p.windows(x + 1, 204, 13, 9, 2, 1, { size: [3, 4.6], alpha: 0.6 })
    })
    ctx.fillStyle = 'rgba(250,252,255,.98)'
    ctx.fillRect(27, 216, 253, 12)
    p.line(112, 216, 280, 216, 0.7, 0.7)
  }

  root.Coco = { ...root.Coco, views: { ...root.Coco.views, sydney, london, cairo, iceland } }
})(window)
