const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
const keys = new Set(),
  dirKeys = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd']
let mode = 'title',
  before = 'title',
  pointer = null,
  hold = null,
  lastTap = -1e4,
  age = 0,
  p,
  stacks,
  guards,
  effects,
  words,
  trails
let time,
  boost,
  reload,
  superTime,
  combo,
  chain,
  chainTime,
  topChain,
  crashes,
  score,
  goal,
  shake,
  broken,
  restock,
  notice,
  freeze,
  second,
  trailTimer,
  record
let GOAL = 30
// The shared scoreboards. Offline, a run waits on this device and the game carries on as usual.
const scores = ShwimpScores.create({ game: 'midnight-zoomies' })
let run
const id = (s) => document.getElementById(s)
const pad = (n) => n.toLocaleString('en-US')
const norm = (x, y) => Math.hypot(x, y)
const palette = [cyan, gold, pink, '#fff', '#fb8938']
const touch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0
function resetInput() {
  hold = pointer = null
  keys.clear()
  lastTap = -1e4
}
function visible(el, show) {
  id(el).hidden = !show
}
function hidePanel() {
  visible('screen', false)
  id('title').inert = id('play').inert = false
}
function scoreBoard(slug, rows) {
  return (
    '<score-board game="midnight-zoomies" board="' + slug + '" rows="' + rows + '"></score-board>'
  )
}
// ranks: scoreboards to show beside the panel's own text
function panel(kicker, title, content, buttons, ranks = '') {
  resetInput()
  id('screen').classList.remove('later')
  visible('screen', true)
  id('title').inert = id('play').inert = true
  id('eyebrow').textContent = kicker
  $('h1').textContent = title
  id('content').innerHTML = content
  id('ranks').innerHTML = ranks
  id('actions').replaceChildren(
    ...buttons.map(([label, action], i) => {
      const b = document.createElement('button')
      b.className = i ? 'small' : 'big'
      b.textContent = label
      b.onclick = () => {
        unlock()
        snd()
        action()
      }
      return b
    })
  )
  id('actions').firstChild.focus({ preventScroll: true })
}
// Results open together with their scoreboard, so they wait for it. Never for long, and offline not at all.
async function showWithScores(slug, posted) {
  const shown = id('ranks').firstChild
  id('screen').classList.add('later')
  id('actions').firstChild.blur() // or a last dash would press it unseen
  let stop
  const drawn = new Promise((done) => {
    let status, rows
    const check = () => (status === 'local' || (status && rows)) && done()
    stop = scores.watch(slug, { period: 'today', limit: 5 }, () => {
      rows = true
      check()
    })
    posted.then((result) => {
      status = result.status
      if (status === 'posted') rows = false // from before this score. The next ones are on their way.
      check()
    })
  })
  await Promise.race([drawn, new Promise((done) => setTimeout(done, 800))])
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  stop()
  if (id('ranks').firstChild !== shown) return // something else has opened since
  id('screen').classList.remove('later')
  id('actions').firstChild.focus({ preventScroll: true })
}
function home() {
  hidePanel()
  resetInput()
  mode = 'title'
  level = 0
  visible('play', false)
  visible('title', true)
  updateRiderButton()
  id('best').innerHTML = '<b>3 FLOORS</b> &nbsp; ★ &nbsp; ' + cleared() + '/3 CLEARED'
}
function learn() {
  before = mode
  mode = 'help'
  panel(
    'AFTER HOURS AT THE MALL',
    'HOW TO PLAY',
    '<div class="guide"><img src="' +
      towers[0].toDataURL() +
      '"><div>Beat the clock! <b>Smash your target number of towers.</b> String five together for invincible Zoomies.</div></div>' +
      '<div class="guide"><img src="' +
      chair.toDataURL() +
      '"><div><b>Hold and steer</b> toward the towers or use the arrow keys. Tap Dash or press Space to burst forward.</div></div>' +
      '<div class="guide"><img src="' +
      bots[0].toDataURL() +
      '"><div><b>Dash through hazards!</b> Break carts, mop up spills and launch bots into more towers.</div></div>' +
      rumor(),
    [
      ['MALL RUN', floors],
      ['Classic', () => pick(0)],
      ['Back', home],
    ]
  )
}
function options() {
  if (mode === 'pause' || mode === 'menu') return
  before = mode
  const game = mode !== 'title'
  mode = game ? 'pause' : 'menu'
  const resume = () => {
    hidePanel()
    mode = before
    if (!game) home()
  }
  const sliders = ['music', 'effects']
    .map(
      (k) =>
        '<label>' +
        (k === 'music' ? 'Music' : 'Effects') +
        '<input type="range" id="' +
        k +
        '" min="0" max="100" value="' +
        cfg[k] +
        '"><output>' +
        cfg[k] +
        '</output></label>'
    )
    .join('')
  panel(
    'MIDNIGHT ZOOMIES',
    game ? 'PIT STOP' : 'SOUND CHECK',
    sliders +
      (game
        ? '<p>Steer with arrows or hold toward a target.<br>Press Space or tap Dash to plow through bots.</p>'
        : ''),
    game
      ? [
          ['RESUME', resume],
          ['Restart', ready],
          ['Title', home],
        ]
      : [['DONE', resume]]
  )
  for (const k of ['music', 'effects']) {
    const slider = id(k)
    slider.oninput = () => {
      cfg[k] = +slider.value
      slider.nextElementSibling.value = slider.value
      save()
      unlock()
    }
    slider.onchange = () => snd('can', 1)
  }
}
function ready() {
  hidePanel()
  resetInput()
  mode = 'ready'
  visible('title', false)
  visible('play', true)
  visible('startTip', true)
  visible('toast', false)
  id('moveHelp').textContent = touch
    ? 'Hold toward a tower to start. Tap DASH for speed.'
    : 'Hold to steer or use arrows. Space to dash.'
  p = { x: 600, y: 460, vx: 0, vy: 0, face: 1, spin: 0, inv: 0 }
  age =
    score =
    crashes =
    broken =
    boost =
    reload =
    superTime =
    shake =
    notice =
    chain =
    chainTime =
    topChain =
    freeze =
    trailTimer =
      0
  time = second = stages[level].seconds
  GOAL = stages[level].goal
  $('#startTip b').textContent = 'WRECK ' + GOAL + ' TUNA TOWERS!'
  setupHazards()
  resetSecrets()
  combo = 1
  goal = false
  guards = []
  effects = []
  words = []
  trails = []
  restock = []
  stacks = [
    [194, 450],
    [1006, 450],
    [126, 223],
    [303, 214],
    [896, 214],
    [1074, 223],
    [167, 687],
    [434, 657],
    [755, 665],
    [1037, 666],
  ].map(([x, y], i) => ({ x, y, k: i % 2, grow: 0 }))
  hud()
  draw()
}
function start() {
  if (mode !== 'ready') return
  mode = 'run'
  run = scores.start()
  visible('startTip', false)
  snd('boost')
  if (cfg.music) {
    tune.currentTime = 0
    unlock()
  }
}
function end() {
  mode = 'end'
  resetInput()
  const { slug } = stages[level]
  const posted = run.finish({ [slug]: score })
  const ranks = '<score-entry game="midnight-zoomies"></score-entry>' + scoreBoard(slug, 5)
  if (level) floorEnd(ranks)
  else classicEnd(ranks)
  showWithScores(slug, posted)
}
function classicEnd(ranks) {
  const best = score > cfg.best
  cfg.best = Math.max(cfg.best, score)
  cfg.most = Math.max(broken, cfg.most)
  save()
  snd(goal ? 'prize' : 'end')
  panel(
    best ? '★ NEW HIGH SCORE ★' : 'CLASSIC ★ BEST ' + pad(cfg.best) + ' · ' + cfg.most + ' TOWERS',
    goal ? (broken >= 55 ? 'TOTAL MAYHEM!' : 'PURRFECT!') : 'STORE CLOSED!',
    '<div class="total">' +
      pad(score) +
      ' PTS</div><div class="bill"><div><small>TOWERS</small><strong>' +
      broken +
      ' / ' +
      GOAL +
      '</strong></div><div><small>BEST CHAIN</small><strong>' +
      topChain +
      '</strong></div><div><small>BOTS LAUNCHED</small><strong>' +
      crashes +
      '</strong></div></div><p>' +
      (goal
        ? broken >= 55
          ? 'Catherine has called an emergency board meeting. You are the entire agenda.'
          : 'Catherine says, “I’m taking this out of your tuna allowance.”'
        : GOAL - broken + ' more towers for a win. Dash through bots to keep your combo!') +
      '</p>',
    [
      ['PLAY AGAIN', ready],
      ['Title', home],
    ],
    ranks
  )
}
function hud() {
  id('count').textContent = goal ? broken + ' ✓' : broken + ' / ' + GOAL
  $('.count').classList.toggle('won', goal)
  id('score').textContent = pad(score)
  id('clock').textContent = Math.ceil(time)
  $('.clock').classList.toggle('warn', time <= 10)
  id('combo').textContent = '×' + combo
  id('bar').style.transform = 'scaleX(' + chainTime / 2.45 + ')'
  id('dash').classList.toggle('ready', canDash())
  $('#dash i').style.transform = 'scaleX(' + (1 - reload / 1.95) + ')'
  $('#dash span').textContent = canDash() ? dashLabel() : reload.toFixed(1) + ' s'
}
function tell(s, hold = 1.55) {
  id('toast').textContent = s
  visible('toast', true)
  notice = hold
}
function float(s, x, y, col = gold, size = 41) {
  words.push({ x, y, text: s, color: col, life: 0.77, size })
}
function burst(x, y, k, vx = 0, vy = 0) {
  let n = reduced ? 8 : 23
  for (let j = 0; j < n; j++) {
    const direction = random(0, 6.283),
      speed = random(100, 470),
      tin = k != null && j < (reduced ? 2 : 6)
    effects.push({
      x,
      y,
      z: 10,
      vx: Math.cos(direction) * speed + vx * 0.25,
      vy: Math.sin(direction) * speed * 0.73 + vy * 0.26,
      vz: random(140, 500),
      r: random(-1.3, 1.3),
      dr: random(-12, 12),
      life: tin ? 0.84 : random(0.28, 0.58),
      can: tin ? k : null,
      flash: !tin && j % 4 === 0,
      s: random(5, 12),
      col: palette[j % 5],
    })
  }
}
function makeStack() {
  let x, y
  for (let i = 0; i < 60; i++) {
    x = random(102, 1095)
    y = random(204, 711)
    if ((x > 910 && y > 630) || norm(p.x - x, p.y - y) < 211) continue
    if (stacks.some((t) => norm(x - t.x, (y - t.y) * 1.18) < 173)) continue
    if (nearSecret(x, y)) continue
    if (fixtures.some((h) => norm(x - h.x, y - h.y) < 145)) continue
    if (guards.some((g) => norm(x - g.x, y - g.y) < 106)) continue
    stacks.push({
      x,
      y,
      k: time <= stages[level].gold || Math.random() < 0.16 ? 2 : Math.random() < 0.5 ? 0 : 1,
      grow: 0.24,
    })
    return
  }
  restock.push(0.3)
}
function smash(i, hitter) {
  const t = stacks.splice(i, 1)[0]
  restock.push(random(0.97, 1.6))
  broken++
  chain++
  chainTime = 2.45
  topChain = Math.max(topChain, chain)
  combo = Math.min(5, chain)
  let points = 100 * combo * (t.k === 2 ? 2 : 1) * (superTime > 0 ? 2 : 1)
  score += points
  snd('can', combo)
  shake = Math.max(shake, boost > 0 ? 8 : 4)
  freeze = 0.032
  burst(t.x, t.y, t.k, hitter.vx, hitter.vy)
  float('+' + points, t.x, t.y - 50, t.k === 2 ? gold : cyan)
  if (hitter === p && boost <= 0 && superTime <= 0) {
    p.vx *= 0.87
    p.vy *= 0.87
  }
  if (chain % 5 === 0 && superTime < 1.4) {
    superTime = level ? 2.1 - level * 0.22 : 3.25
    snd('prize')
    tell('ZOOMIES!  ×2 + INVINCIBLE')
    callBell()
  }
  if (broken === GOAL) {
    goal = true
    tell(level ? 'FLOOR CLEAR! GO FOR POINTS!' : '30 DOWN!  AIM FOR 55!', 2)
    snd('prize')
  }
  if (!level && broken === 55) {
    tell('55 DOWN! TOTAL MAYHEM!', 2)
    snd('prize')
  }
}
function input() {
  let x = +(keys.has('arrowright') || keys.has('d')) - +(keys.has('arrowleft') || keys.has('a'))
  let y = +(keys.has('arrowdown') || keys.has('s')) - +(keys.has('arrowup') || keys.has('w'))
  let speed = 1
  if (!x && !y && pointer) {
    x = pointer.x - p.x
    y = pointer.y - p.y
    const d = norm(x, y)
    speed = Math.min(1, d / 92)
    if (d < 12) {
      if (hold === null) pointer = null
      return [0, 0, 0]
    }
  }
  const d = norm(x, y) || 1
  return [x / d, y / d, speed]
}
function dash() {
  if (mode === 'ready') start()
  if (mode !== 'run' || !canDash()) return
  let [x, y] = input()
  if (!x && !y) {
    const d = norm(p.vx, p.vy)
    x = d > 40 ? p.vx / d : p.face
    y = d > 40 ? p.vy / d : 0
  }
  boost = 0.215
  riderDash()
  p.spin = p.slide = 0
  p.vx = 1250 * x
  p.vy = 1250 * y
  snd('boost')
}
function wall(q, x1, x2, y1, y2, damping) {
  let impact = 0
  for (const [a, b, min, max] of [
    ['x', 'vx', x1, x2],
    ['y', 'vy', y1, y2],
  ]) {
    if (q[a] < min || q[a] > max) {
      impact = Math.max(impact, Math.abs(q[b]))
      q[a] = clamp(q[a], min, max)
      q[b] = -q[b] * damping
    }
  }
  if (q === p && impact > 310) {
    snd('bump')
    shake = 3
  }
}
function addBot() {
  let x = p.x < 600 ? 1105 : 95,
    y = p.y < 445 ? 630 : 218
  guards.push({
    king: guards.length === 2,
    x,
    y,
    vx: 0,
    vy: 0,
    ax: 0,
    ay: 0,
    loose: 0,
    warn: 0,
    rush: 0,
    wait: random(1.5, 3),
  })
  snd('bot')
  tell(
    guards.length === 1
      ? 'DASH THROUGH THE BOTS!'
      : guards.length === 2
      ? 'MORE BOTS!'
      : 'KING VAC HAS ARRIVED!',
    1.7
  )
}
function robot(b, dt) {
  const dx = p.x - b.x,
    dy = p.y - b.y,
    d = norm(dx, dy) || 1
  if (b.loose > 0) {
    b.loose = Math.max(0, b.loose - dt)
    b.vx *= 1 - dt * 0.59
    b.vy *= 1 - dt * 0.59
  } else if (b.warn > 0) {
    b.warn -= dt
    if (b.warn <= 0) {
      b.rush = b.king ? 0.79 : 0.59
      b.vx = b.ax * 680
      b.vy = b.ay * 680
    }
  } else if (b.rush > 0) {
    b.rush -= dt
    if (b.rush <= 0) b.wait = b.king ? 1.65 : random(2.2, 4.1)
  } else {
    b.wait -= dt
    const speed = 68 + (60 - time) * 1.26
    b.vx += ((dx / d) * speed - b.vx) * dt * 5
    b.vy += ((dy / d) * speed - b.vy) * dt * 5
    if (b.wait <= 0) {
      b.ax = dx / d
      b.ay = dy / d
      b.vx = b.vy = 0
      b.warn = 0.86
      snd('bot')
    }
  }
  b.x += b.vx * dt
  b.y += b.vy * dt
  wall(b, b.king ? 82 : 64, W - (b.king ? 82 : 64), b.king ? 208 : 178, b.king ? 727 : 748, 0.94)
  const royal = rider === 1 && boost > 0 && d < 210
  if ((royal || d < (b.king ? 111 : 82)) && !b.loose) {
    if (boost > 0 || superTime > 0) {
      b.loose = 1.28
      b.warn = b.rush = 0
      b.wait = 1.5
      const r = royal && d > 100 ? 0 : norm(p.vx, p.vy)
      b.vx = r > 25 ? (940 * p.vx) / r : (-dx / d) * 940
      b.vy = r > 25 ? (940 * p.vy) / r : (-dy / d) * 940
      burst(b.x, b.y, null)
      crashes++
      dropFile(b)
      score += b.king ? 1250 : 250
      float(b.king ? 'KING! +1250' : 'BONK! +250', b.x, b.y - 52)
      snd('can', 4)
      shake = 6
    } else if (p.inv <= 0) {
      p.inv = 1.45
      p.spin = 0.4
      shake = 8
      combo = 1
      chain = chainTime = 0
      p.vx = (dx / d) * 690
      p.vy = (dy / d) * 690
      b.vx = -p.vx * 0.43
      b.vy = -p.vy * 0.43
      b.wait = 2
      b.warn = b.rush = 0
      snd('zap')
      float('BZZZT!', p.x, p.y - 55, '#ff78b2')
      burst(p.x, p.y, null)
    }
  }
}
function step(dt) {
  const was = time
  time = Math.max(0, time - dt)
  if (time <= 0) {
    hud()
    end()
    return
  }
  const stage = stages[level]
  if (stage.bots.some((t) => was > t && time <= t)) addBot()
  if (was > stage.gold && time <= stage.gold) {
    tell('GOLD RUSH!  DOUBLE TUNA!')
    snd('prize')
    for (const t of stacks) t.k = 2
  }
  if (Math.ceil(time) !== second) {
    second = Math.ceil(time)
    if (second <= 5) snd('tick')
  }
  notice -= dt
  if (notice <= 0) visible('toast', false)
  chainTime = Math.max(0, chainTime - dt)
  if (!chainTime) {
    chain = 0
    combo = 1
  }
  boost = Math.max(0, boost - dt)
  reload = Math.max(0, reload - dt)
  superTime = Math.max(0, superTime - dt)
  shake = Math.max(0, shake - dt * 34)
  p.inv = Math.max(0, p.inv - dt)
  p.spin = Math.max(0, p.spin - dt)
  if (freeze > 0) {
    freeze -= dt
    return
  }
  const [ax, ay, s] = input()
  p.slide = Math.max(0, p.slide - dt)
  if (boost <= 0 && p.spin < 0.24 && !p.slide) {
    const target = superTime > 0 ? 650 : 492
    const turn = dt * (pointer ? 9.7 : ax || ay ? 6.5 : 4.9)
    p.vx += (ax * s * target - p.vx) * turn
    p.vy += (ay * s * target - p.vy) * turn
  }
  p.x += p.vx * dt
  p.y += p.vy * dt
  if (Math.abs(p.vx) > 30) p.face = p.vx > 0 ? 1 : -1
  wall(p, 66, W - 66, 181, 734, boost > 0 ? 0.89 : 0.59)
  if (level) tickHazards(dt)
  for (const b of guards) robot(b, dt)
  for (let i = guards.length - 1; i >= 0; i--)
    for (let j = 0; j < i; j++) {
      const a = guards[i],
        b = guards[j],
        dx = a.x - b.x,
        dy = a.y - b.y,
        d = norm(dx, dy) || 1
      const minGap = a.king || b.king ? 122 : 98
      if (!a.loose && !b.loose && d < minGap) {
        const push = ((minGap - d) * 0.38) / d
        a.x += dx * push
        b.x -= dx * push
        a.y += dy * push
        b.y -= dy * push
      }
    }
  for (let i = restock.length - 1; i >= 0; i--)
    if ((restock[i] -= dt) <= 0) {
      restock.splice(i, 1)
      makeStack()
    }
  for (let i = stacks.length - 1; i >= 0; i--) {
    let t = stacks[i]
    t.grow = Math.max(0, t.grow - dt)
    if (t.grow > 0.11) continue
    if (norm(p.x - t.x, p.y - t.y) < 85) smash(i, p)
    else
      for (const b of guards)
        if (b.loose && norm(b.x - t.x, b.y - t.y) < (b.king ? 110 : 83)) {
          smash(i, b)
          break
        }
  }
  checkSecrets(dt)
  trailTimer -= dt
  if (trailTimer <= 0 && norm(p.vx, p.vy) > 90) {
    trailTimer = 0.019
    for (const offset of [-26, 26]) {
      const hot = superTime > 0 || boost > 0
      trails.push({
        x: p.x + offset,
        y: p.y + 40,
        r: Math.atan2(p.vy, p.vx),
        col: hot ? palette[Math.floor(age * 20) % 5] : riders[rider].trail,
        life: hot ? 0.47 : 0.27,
        max: hot ? 0.47 : 0.27,
        s: hot ? 21 : 10,
      })
    }
  }
  for (const f of effects) {
    f.life -= dt
    f.x += f.vx * dt
    f.y += f.vy * dt
    f.z += f.vz * dt
    f.vz -= 1390 * dt
    f.r += f.dr * dt
    if (f.z < 0) {
      f.z = 0
      f.vz *= -0.37
      f.vx *= 0.78
      f.vy *= 0.78
    }
  }
  for (const w of words) {
    w.y -= 64 * dt
    w.life -= dt
  }
  for (const a of trails) a.life -= dt
  effects = effects.filter((e) => e.life > 0)
  words = words.filter((e) => e.life > 0)
  trails = trails.filter((e) => e.life > 0)
}
