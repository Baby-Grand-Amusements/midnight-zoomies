const W = 1200,
  H = 800,
  ink = '#170f3d',
  pink = '#ff146e',
  cyan = '#32fff5',
  gold = '#ffe826'
const pics = {},
  canPics = [],
  towers = [],
  bots = []
let c, chair, mall
const random = (a, b) => a + Math.random() * (b - a),
  clamp = (n, l, h) => Math.max(l, Math.min(h, n))
function stamp(w, h, paint) {
  const prev = c,
    el = document.createElement('canvas')
  el.width = w * 2
  el.height = h * 2
  c = el.getContext('2d')
  c.scale(2, 2)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  paint()
  c = prev
  return el
}
function disk(x, y, rx, ry, fill, line = 0, stroke = ink) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  shape(fill, line, stroke)
}
function shape(fill, line, stroke = ink) {
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (line) {
    c.strokeStyle = stroke
    c.lineWidth = line
    c.stroke()
  }
}
function poly(points, fill, line = 0, stroke = ink) {
  c.beginPath()
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.closePath()
  shape(fill, line, stroke)
}
function box(x, y, w, h, r, fill, line = 0, stroke = ink) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  shape(fill, line, stroke)
}
function cross(x, y, size, color) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  poly([-1, 0, -0.25, -0.2, 0, -1.2, 0.24, -0.18, 1, 0, 0.24, 0.18, 0, 1.2, -0.24, 0.2], color)
  c.restore()
}
function cachedArt() {
  chair = stamp(140, 140, () => c.drawImage(pics.chair, 0, 0, 140, 140))
  mall = stamp(1200, 800, () => c.drawImage(pics.mall, 0, 0, W, H))
  for (const face of [pink, cyan, gold]) {
    canPics.push(
      stamp(42, 33, () => {
        box(2, 6, 38, 24, 6, '#8390d8', 2.5)
        box(2, 8, 38, 19, 4, face, 2)
        box(5, 10, 3, 14, 1, '#ffffff93')
        box(32, 9, 6, 16, 1, '#260a6440')
        disk(21, 6.5, 19, 5, '#eaffff', 2)
        disk(22, 6, 12, 2.4, '#9eabe0')
        disk(17, 6, 4.5, 1.6, '#f6ffff')
        const fish = face === pink ? '#fff5ba' : '#2e2791'
        disk(19, 18, 8.7, 4.9, fish)
        poly([24, 18, 31, 13, 31, 23], fish)
        disk(15.5, 17, 1.2, 1.2, face)
      })
    )
  }
  for (let k = 0; k < 3; k++)
    towers.push(
      stamp(128, 98, () => {
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 3 - j; i++)
            c.drawImage(canPics[k], 4 + j * 20 + i * 40, 64 - j * 28, 40, 31)
      })
    )
  for (let k = 0; k < 3; k++)
    bots.push(
      stamp(112, 94, () => {
        c.translate(56, 50)
        const color = k === 2 ? '#8791bd' : k === 1 ? gold : '#ff465a'
        for (const dir of [-1, 1]) {
          box(dir * 41 - 8, -3, 16, 20, 5, ink)
          for (let i = -1; i <= 1; i++)
            poly(
              [dir * 38, 17, dir * (44 + i * 6), 26, dir * (49 + i * 6), 27, dir * 41, 15],
              '#6b75ae',
              2
            )
        }
        disk(0, 14, 46, 23, ink, 3)
        disk(0, 6, 46, 23, '#736aab', 3)
        disk(0, -2, 46, 25, '#fcf4ed', 3)
        disk(0, -3, 40, 19, color, 3)
        box(-32, -7, 64, 27, 11, '#19113c', 3)
        for (const dir of [-1, 1]) {
          const x = dir * 14
          if (k === 2) {
            c.save()
            c.translate(x, 7)
            c.rotate(0.78)
            box(-2, -8, 4, 16, 1, cyan)
            box(-8, -2, 16, 4, 1, cyan)
            c.restore()
          } else
            poly(
              [x - dir * 8, 3, x + dir * 9, -1, x + dir * 6, 9, x - dir * 5, 11],
              k === 1 ? '#ff3158' : gold
            )
        }
        box(-15, -30, 30, 14, 6, ink)
        box(-11, -43, 22, 20, 8, k === 2 ? '#6973ae' : pink, 3)
        box(-6, -39, 5, 9, 2, '#fff')
      })
    )
}
function word(text, x, y, size, color = '#fff', angle = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.transform(1, 0, -0.12, 1, 0, 0)
  c.font = size + 'px Z,sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.strokeStyle = ink
  c.lineWidth = Math.max(4, size * 0.16)
  c.strokeText(text, 0, 0)
  c.fillStyle = color
  c.fillText(text, 0, 0)
  c.restore()
}
function shadow(x, y, r) {
  disk(x, y, r, r * 0.29, '#150c55a8')
}
function drawStack(t) {
  const scale = clamp(1 - t.grow * 4, 0.12, 1),
    h = t.k === 2 ? 1.08 : 1
  c.save()
  c.translate(t.x, t.y + 37)
  c.scale(scale * h, scale * h)
  shadow(0, 0, 68)
  c.drawImage(towers[t.k], -64, -92, 128, 98)
  const s = Math.max(0, Math.sin(age * 5 + t.x)) * 11
  cross(25, -86, s, '#fff')
  if (t.k === 2) cross(-38, -67, 7 + 4 * Math.cos(age * 7), gold)
  c.restore()
}
function drawBot(b) {
  c.save()
  c.translate(b.x, b.y)
  if (b.king) c.scale(1.55, 1.55)
  shadow(0, 33, 53)
  if (b.warn > 0) {
    c.save()
    c.rotate(Math.atan2(b.ay, b.ax))
    poly([0, -16, 460, -35, 460, 35, 0, 16], '#ff235943')
    c.setLineDash([16, 12])
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(470, 0)
    shape(null, 4, '#ff779e')
    c.restore()
    word('!', b.king ? 40 : 0, -58, 52, gold)
  }
  c.rotate(b.loose > 0 ? b.loose * 11 : Math.sin(age * 9 + b.x * 0.008) * 0.06)
  c.drawImage(bots[b.loose > 0 ? 2 : b.warn > 0 ? 1 : 0], -56, -50, 112, 94)
  if (b.king) {
    poly([-23, -28, -28, -52, -11, -42, 0, -59, 11, -42, 28, -52, 23, -28], gold, 3)
    box(-24, -34, 48, 9, 3, '#ffac09', 3)
    disk(0, -40, 5, 6, pink, 2)
    for (const dir of [-1, 1]) disk(17 * dir, -40, 2.8, 2.8, cyan)
  } else if (!b.loose)
    disk(0, -33, 12, 10, 'rgba(255,255,220,' + (0.35 + Math.sin(age * 16) * 0.32) + ')')
  c.restore()
}
function cat() {
  const { x, y, vx, vy, face } = p
  shadow(x, y + 44, 55)
  c.save()
  c.translate(x, y)
  if (p.inv > 0 && Math.floor(p.inv * 10) % 2) c.globalAlpha = 0.59
  if (superTime > 0 || boost > 0) {
    disk(0, 2, 65 + Math.sin(age * 16) * 3, 60, '#ffe73b48', 5, superTime > 0 ? gold : cyan)
    for (let i = 0; i < 5; i++)
      cross(Math.cos(age * 6 + i * 1.26) * 67, Math.sin(age * 6 + i * 1.26) * 62, 9, '#fffed9')
  }
  c.rotate(p.spin > 0 ? Math.PI * 2 * (1 - p.spin / 0.4) : clamp(vx * 0.00024, -0.24, 0.24))
  c.scale(face * (1 + boost * 0.46), 1 + Math.cos(age * 10) * 0.024 - Math.abs(vy) * 0.0001)
  c.drawImage(riders[rider].sprite, -62, -69, 124, 124)
  c.restore()
}
function draw() {
  c.save()
  c.lineJoin = 'round'
  if (shake > 0 && !reduced) c.translate(random(-shake, shake), random(-shake, shake))
  c.drawImage(level < 2 ? mall : pics[stages[level].bg], 0, 0, W, H)
  if (level) drawLanes()
  if (mode === 'ready') {
    for (const t of stacks.slice(0, 2)) {
      c.save()
      c.translate(p.x, p.y)
      c.rotate(Math.atan2(t.y - p.y, t.x - p.x))
      for (let i = 0; i < 3; i++) {
        let n = 88 + i * 23 + ((age * 30) % 23)
        poly([n, -13, n + 12, -13, n + 22, 0, n + 12, 13, n, 13, n + 10, 0], '#9dfdf7a8')
      }
      c.restore()
    }
  }
  if (pointer && mode === 'run') {
    disk(pointer.x, pointer.y, 18, 18, '#31eada33', 3, '#eeffff')
    cross(pointer.x, pointer.y, 11, cyan)
  }
  for (const a of trails) {
    c.globalAlpha = (a.life / a.max) * 0.65
    c.save()
    c.translate(a.x, a.y)
    c.rotate(a.r)
    box(-a.s, -3, a.s * 2, 6, 3, a.col)
    c.restore()
  }
  c.globalAlpha = 1
  drawPower()
  const queue = [
    ...stacks,
    ...guards,
    ...carts,
    ...fixtures.filter((h) => h.kind === 'pad' && h.wait <= 0),
    p,
  ].sort((a, b) => a.y - b.y)
  for (const obj of queue) {
    if (obj === p) cat()
    else if (obj.kind) drawProp(obj)
    else if (obj.k != null) drawStack(obj)
    else drawBot(obj)
  }
  if (level) drawWarnings()
  drawSecret()
  for (const f of effects) {
    c.save()
    c.globalAlpha = clamp(f.life * 4, 0, 1)
    c.translate(f.x, f.y - f.z)
    c.rotate(f.r)
    if (f.can != null) c.drawImage(canPics[f.can], -19, -15, 38, 30)
    else if (f.flash) cross(0, 0, f.s * f.life * 3, f.col)
    else box(-f.s, -f.s / 2, f.s * 2, f.s, 2, f.col)
    c.restore()
  }
  for (const l of words) {
    c.globalAlpha = clamp(l.life * 4, 0, 1)
    word(l.text, clamp(l.x, 92, W - 92), Math.max(98, l.y), l.size, l.color, -0.09)
  }
  c.globalAlpha = 1
  if (superTime > 0) {
    c.strokeStyle = gold
    c.lineWidth = 14
    c.strokeRect(0, 0, W, H)
    word('ZOOMIES!  ' + superTime.toFixed(1), 600, 755, 44, gold)
  }
  c.restore()
}
