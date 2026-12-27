const stages = [
  { name: 'Classic', slug: 'classic', seconds: 60, goal: 30, bots: [54, 38, 21], gold: 15 },
  {
    name: 'Cart Attack',
    slug: 'cart-attack',
    bg: 'mall',
    prop: 'cart',
    tip: 'Dodge the orange lanes or dash into carts.',
    seconds: 40,
    goal: 26,
    bots: [33, 16],
    gold: 8,
    report: '“I see you’ve discovered our express checkout.”',
  },
  {
    name: 'Soda Slide',
    slug: 'soda-slide',
    bg: 'food',
    prop: 'soda',
    tip: 'Watch for carts! Dash through soda to avoid a skid.',
    seconds: 40,
    goal: 32,
    bots: [35, 20],
    gold: 8,
    report: '“I asked for a small soda. This is a lake.”',
  },
  {
    name: 'Pinball Panic',
    slug: 'pinball-panic',
    bg: 'arcade',
    prop: 'pad',
    tip: 'Bumpers join the mayhem. Dash to smash them!',
    seconds: 40,
    goal: 38,
    bots: [36, 23, 12],
    gold: 8,
    report: '“Congratulations. You’ve been banned from the arcade.”',
  },
]
let level = 0,
  carts = [],
  fixtures = [],
  wave,
  nextCart,
  nextSpill,
  nextPad
const props = {}
cfg.floors ??= {}
function cleared() {
  return stages.slice(1).filter((s, i) => cfg.floors[i + 1]?.most >= s.goal).length
}
function pick(i) {
  level = i
  ready()
}
function floors() {
  mode = 'floors'
  visible('title', true)
  visible('play', false)
  const cards = stages
    .slice(1)
    .map((s, index) => {
      const i = index + 1,
        rec = cfg.floors[i],
        won = rec?.most >= s.goal
      return (
        '<button class="floor" data-stage="' +
        i +
        '"><span class="poster"><img alt="" src="' +
        props[s.prop].toDataURL() +
        '"><em>' +
        (won ? '✓ ' : '') +
        '0' +
        i +
        '</em></span><strong>' +
        s.name.toUpperCase() +
        '</strong><b>' +
        s.goal +
        ' TOWERS</b><span class="hint">' +
        s.tip +
        '</span><small>' +
        (rec ? 'BEST ' + pad(rec.score) + ' PTS' : ['EASY', 'MEDIUM', 'WILD'][index]) +
        '</small></button>'
      )
    })
    .join('')
  panel('MALL RUN  ★  40 SECONDS EACH', 'PICK A FLOOR', '<div class="floors">' + cards + '</div>', [
    ['Back', home],
    ['High scores', highScores],
  ])
  id('actions').firstChild.className = 'small'
  document.querySelectorAll('.floor').forEach((btn) => {
    const i = Number(btn.dataset.stage)
    btn.firstChild.style.backgroundImage = 'url(' + art[stages[i].bg] + ')'
    btn.onclick = () => {
      unlock()
      snd()
      pick(i)
    }
  })
  $('.floor').focus({ preventScroll: true })
}
function highScores() {
  mode = 'scores'
  const first = level || 1
  const tabs = [1, 2, 3, 0]
    .map((i) => '<button data-stage="' + i + '">' + stages[i].name + '</button>')
    .join('')
  panel(
    'MOST WANTED BY MALL SECURITY',
    'HIGH SCORES',
    '<div class="wings" role="group" aria-label="Board">' + tabs + '</div>',
    [['Back', floors]],
    scoreBoard(stages[first].slug, 10)
  )
  id('actions').firstChild.className = 'small'
  const buttons = document.querySelectorAll('.wings button')
  const show = (i) => {
    $('#ranks score-board').setAttribute('board', stages[i].slug)
    buttons.forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.stage) === i))
  }
  buttons.forEach((b) => {
    b.onclick = () => {
      unlock()
      snd()
      show(Number(b.dataset.stage))
    }
  })
  show(first)
}
function floorEnd(ranks) {
  const s = stages[level],
    rec = cfg.floors[level] || { score: 0, most: 0 },
    best = score > rec.score
  cfg.floors[level] = { score: Math.max(score, rec.score), most: Math.max(broken, rec.most) }
  save()
  snd(goal ? 'prize' : 'end')
  const next = goal && level < 3
  const buttons = next
    ? [
        ['NEXT FLOOR', () => pick(level + 1)],
        ['Retry', ready],
      ]
    : [['TRY AGAIN', ready]]
  buttons.push(['Floors', floors], ['Title', home])
  panel(
    s.name.toUpperCase() + ' ★ ' + (best ? 'NEW BEST!' : 'BEST ' + pad(rec.score)),
    goal
      ? level === 3 && cleared() === 3
        ? 'MALL CLEARED!'
        : 'FLOOR CLEAR!'
      : broken >= GOAL - 5
      ? 'SO CLOSE!'
      : 'TIME’S UP!',
    '<div class="total">' +
      pad(score) +
      ' PTS</div><div class="bill"><div><small>TOWERS</small><strong>' +
      broken +
      ' / ' +
      GOAL +
      '</strong></div><div><small>BEST CHAIN</small><strong>' +
      topChain +
      '</strong></div><div><small>FLOORS</small><strong>' +
      cleared() +
      ' / 3</strong></div></div><p>' +
      (goal ? 'Catherine: ' + s.report : GOAL - broken + ' more to clear! ' + s.tip) +
      '</p>',
    buttons,
    ranks
  )
}
function setupHazards() {
  carts = []
  fixtures = []
  p.slide = 0
  wave = 0
  nextCart = 2.2
  nextSpill = level === 2 ? 0.65 : 3.6
  nextPad = 0.7
}
function sendCart() {
  const dir = Math.random() < 0.5 ? -1 : 1
  const y = clamp(p.y + random(-120, 120), 195, 680)
  const speed = random(400, 490) + level * 32
  carts.push({ kind: 'cart', x: dir > 0 ? -75 : W + 75, y, vx: dir * speed, wait: 1.15 })
  wave++
  if (level === 3 && wave % 2 === 0 && time > 3) {
    // A staggered return lane leaves at least a chair-width between carts.
    const other = y < 438 ? y + 260 : y - 260
    carts.push({ kind: 'cart', x: dir > 0 ? W + 75 : -75, y: other, vx: -dir * speed, wait: 1.69 })
  }
  beep(415, 370, 0.12, 0.11, 0, 'triangle')
  beep(415, 370, 0.14, 0.11, 0.18, 'triangle')
}
function placeFixture(kind) {
  // Leave a steering lane between the new hazard and nearby objects.
  for (let i = 0; i < 70; i++) {
    const x = random(152, 1048),
      y = random(245, 638)
    if (nearSecret(x, y)) continue
    if (norm(p.x - x, p.y - y) < 180 || (x > 875 && y > 570)) continue
    if (
      stacks.some((t) => norm(t.x - x, t.y - y) < 132) ||
      fixtures.some((h) => norm(h.x - x, h.y - y) < 224)
    )
      continue
    fixtures.push({ kind, x, y, wait: 0.84, life: kind === 'pad' ? 8.5 : 7.5 })
    beep(kind === 'pad' ? 450 : 810, 265, 0.15, 0.08)
    return
  }
}
function collide(h) {
  const dx = p.x - h.x,
    dy = p.y - h.y,
    d = norm(dx, dy) || 1
  const cart = h.kind === 'cart',
    spill = h.kind === 'soda'
  if ((spill ? norm(dx, dy * 1.38) : d) > (spill ? 106 : 85)) return
  if (boost > 0 || superTime > 0) {
    const prize = cart ? 500 : 250
    score += prize
    float((cart ? 'CRUNCH!' : spill ? 'SPLASH!' : 'POP!') + ' +' + prize, h.x, h.y - 34, cyan)
    burst(h.x, h.y, null, p.vx, p.vy)
    snd('can', 4)
    shake = 5
    h.done = true
  } else if (p.inv <= 0) {
    p.inv = 1.35
    p.spin = 0.4
    shake = 7
    if (cart || spill) {
      chain = chainTime = 0
      combo = 1
    }
    if (cart) {
      p.vx = Math.sign(h.vx) * 780
      p.vy = dy > 0 ? 245 : -245
      snd('bump')
      beep(225, 60, 0.28, 0.15, 0, 'triangle')
      h.done = true
    } else if (spill) {
      const speed = norm(p.vx, p.vy),
        a = (speed > 10 ? Math.atan2(p.vy, p.vx) : 0) + (Math.random() < 0.5 ? 1 : -1) * 0.77
      p.vx = Math.cos(a) * 695
      p.vy = Math.sin(a) * 695
      p.slide = 0.43
      beep(1200, 170, 0.39, 0.08)
      h.done = true
    } else {
      p.vx = (dx / d) * 955
      p.vy = (dy / d) * 955
      p.slide = 0.28
      beep(245, 980, 0.17, 0.13, 0, 'triangle')
      beep(600, 1480, 0.18, 0.09, 0.07)
      h.pop = 0.22
    }
    burst(p.x, p.y, null)
    float(
      cart ? 'CLANG!' : spill ? 'SKIIIID!' : 'BOING!',
      clamp(p.x, 110, W - 110),
      p.y - 50,
      spill ? '#ffa2ef' : gold
    )
  }
}
function tickHazards(dt) {
  nextCart -= dt
  if (nextCart <= 0 && time > 1.6) {
    sendCart()
    nextCart = random(5.1, 7.4) - level * 0.69
  }
  if (level >= 2 && (nextSpill -= dt) <= 0 && time > 1.4) {
    placeFixture('soda')
    nextSpill = random(3.7, 5.6) + (level === 3 ? 2 : 0)
  }
  if (level === 3 && (nextPad -= dt) <= 0 && time > 1.4) {
    placeFixture('pad')
    nextPad = random(3.2, 4.7)
  }
  for (const h of carts) {
    h.wait -= dt
    if (h.wait > 0) continue
    h.x += h.vx * dt
    collide(h)
  }
  for (const h of fixtures) {
    h.wait -= dt
    if (h.wait > 0) continue
    h.life -= dt
    if (h.pop > 0) h.pop -= dt
    if (h.life > 0.18) collide(h)
  }
  carts = carts.filter((h) => !h.done && h.x >= -80 && h.x <= W + 80)
  fixtures = fixtures.filter((h) => !h.done && h.life > 0)
}
function makeProps() {
  props.cart = stamp(148, 128, () => {
    c.translate(73, 66)
    for (const x of [-24, 40]) {
      disk(x, 41, 12, 12, ink)
      disk(x, 41, 6, 6, cyan)
    }
    box(-42, 23, 95, 12, 6, '#b5eaff', 5)
    poly([-58, -39, -42, -39, -30, 28, -39, 28, -50, -29, -58, -29], '#cde7ff', 4)
    box(-68, -45, 32, 15, 6, pink, 5)
    c.save()
    c.translate(5, -30)
    c.rotate(-0.2)
    box(-30, -18, 53, 42, 7, '#ff6254', 4)
    box(-13, -17, 14, 32, 0, gold)
    disk(-16, -20, 10, 7, gold, 3)
    disk(2, -20, 9, 7, gold, 3)
    c.restore()
    c.save()
    c.translate(38, -26)
    c.rotate(0.23)
    box(-16, -21, 32, 39, 5, cyan, 4)
    box(-16, -15, 32, 6, 2, '#fff')
    c.restore()
    poly([-42, -28, 63, -28, 48, 18, -32, 18], '#ff8824', 6)
    poly([-35, -21, 56, -21, 45, 8, -31, 8], gold)
    for (let x = -23; x <= 37; x += 15) box(x, -20, 6, 31, 3, '#bf3a26')
    box(-47, -34, 115, 12, 5, '#ffffc5', 5)
    box(-28, -10, 74, 5, 2, '#ff8422')
    poly([0, -18, 17, -18, 9, -4, 23, -4, -4, 20, 2, 4, -11, 4], '#fff', 3)
  })
  props.soda = stamp(148, 128, () => {
    c.translate(74, 64)
    disk(0, 37, 64, 19, pink, 4)
    disk(0, 34, 55, 13, '#ff7cde')
    for (const [x, y, r] of [
      [-48, -17, 8],
      [39, 2, 10],
      [50, -23, 5],
      [-43, 10, 5],
    ]) {
      disk(x, y, r, r, pink, 3)
      disk(x - 2, y - 2, r * 0.42, r * 0.42, '#fff')
    }
    c.rotate(0.36)
    poly([-6, -23, -6, -53, 17, -63, 21, -54, 4, -47, 4, -23], cyan, 4)
    poly([-30, -25, 30, -25, 23, 41, -21, 41], pink, 5)
    poly([-23, -18, -9, -18, -4, 36, -16, 36], '#ff98cf')
    box(-36, -32, 72, 14, 6, '#fdffff', 5)
    disk(2, 6, 19, 19, gold, 3)
    poly([2, -9, 13, -9, 5, 2, 15, 2, -5, 20, 0, 9, -11, 9], pink, 2)
  })
  props.pad = stamp(148, 128, () => {
    c.translate(74, 62)
    disk(0, 29, 63, 30, '#5138b6', 6)
    disk(0, 21, 60, 29, cyan, 5)
    box(-50, -16, 100, 50, 17, '#c41e5b', 4)
    for (let x = -38; x <= 38; x += 19) box(x - 5, 7, 10, 22, 4, gold)
    disk(0, 1, 60, 35, '#e63799', 5)
    disk(0, -9, 61, 35, gold, 5)
    disk(0, -13, 49, 28, '#ff246f', 4)
    const points = []
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 5 - Math.PI / 2,
        r = j % 2 ? 16 : 34
      points.push(Math.cos(a) * r, Math.sin(a) * r * 0.72 - 13)
    }
    poly(points, '#ffffc5', 3)
    cross(-46, -30, 12, '#fff')
  })
}
function drawLanes() {
  for (const h of fixtures) {
    c.save()
    c.translate(h.x, h.y + 14)
    const soda = h.kind === 'soda'
    if (h.wait > 0) {
      const col = soda ? '#ff83ee' : gold
      c.setLineDash([16, 9])
      disk(0, 0, 80, 48, col + '44', 5, col)
      c.setLineDash([])
      c.drawImage(props[h.kind], -42, -44, 84, 73)
      disk(41, -29, 19, 19, col, 4)
      word('!', 41, -27, 41, '#fff')
    } else if (soda) {
      c.globalAlpha = clamp(h.life * 2, 0, 1)
      const wave = 3 * Math.sin(age * 4 + h.x)
      disk(0, 4, 94 + wave, 62, '#750957', 5, ink)
      disk(0, 0, 93 + wave, 59, '#f52eac', 4, '#ffadf5')
      disk(0, 0, 77 + wave, 48, '#d9147f', 3, '#ff7bd6')
      disk(50, -25, 16, 6, '#ffbafd')
      disk(-56, 23, 11, 5, '#ffbafd')
      c.drawImage(props.soda, -75, -64, 130, 112)
      cross(58, 16, 9 + wave, '#fff')
    }
    c.restore()
  }
  for (const h of carts) {
    if (h.wait <= 0 || h.wait > 1.15) continue
    c.save()
    c.translate(h.vx > 0 ? 0 : W, h.y)
    c.scale(Math.sign(h.vx), 1)
    box(0, -85, W, 170, 0, '#ff741d39')
    for (const y of [-85, 79]) {
      box(0, y, W, 6, 0, '#ff6a25')
      for (let i = 0; i < W; i += 50) box(i, y, 26, 6, 0, '#ffef76')
    }
    for (let x = 80 + (reduced ? 0 : (age * 170) % 100); x < W; x += 100)
      poly([x, -20, x + 19, -20, x + 37, 0, x + 19, 20, x, 20, x + 18, 0], '#ffce48c9', 3)
    c.restore()
  }
}
function drawWarnings() {
  for (const h of carts)
    if (h.wait > 0 && h.wait <= 1.15) {
      const x = h.vx > 0 ? 60 : W - 60
      disk(x, h.y, 45, 45, '#ff5826', 6, ink)
      disk(x, h.y, 39, 39, null, 4, gold)
      word('!', x, h.y, 80)
    }
}
function drawProp(h) {
  if (h.wait > 0) return
  const cart = h.kind === 'cart'
  c.save()
  c.translate(h.x, h.y)
  shadow(0, 47, 62)
  if (cart) {
    c.scale(Math.sign(h.vx), 1)
    for (let i = -1; i <= 1; i++) box(-95 - 10 * i, -4 + i * 18, 47, 6, 3, '#fff5af')
    c.rotate(Math.sin(age * 25) * 0.04)
  } else {
    const scale = clamp(h.life * 4, 0, 1) * (h.pop > 0 ? 1 + h.pop : 1 + 0.035 * Math.sin(age * 7))
    c.scale(scale, scale)
  }
  c.drawImage(props[h.kind], -74, -64, 148, 128)
  c.restore()
}
