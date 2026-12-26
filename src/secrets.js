// The first discovery opens the rider picker. Only discoveries persist between rounds.
const riders = [
  {
    name: 'Shwimp',
    key: 'chair',
    trail: cyan,
    skill: 'Original Zoomies',
    desc: 'Dash straight into bots to launch them through towers.',
  },
  {
    name: 'Catherine',
    key: 'catherine',
    trail: gold,
    skill: 'Executive Order',
    desc: 'Dash to send every bot in your golden ring flying.',
    quote: '“I’ve cleared my schedule. And the floor.”',
  },
  {
    name: 'Serena',
    key: 'serena',
    trail: '#ff71d3',
    skill: 'Double Agent',
    desc: 'Dash twice before recharging. Turn between dashes for a quick getaway.',
    quote: '“What envelope?”',
  },
]
const bell = { x: 676, y: 196 },
  claw = { x: 527, y: 188 }
let found = [1, 2].includes(cfg.found) ? cfg.found : 0
let rider = Number.isInteger(cfg.rider) && cfg.rider >= 0 && cfg.rider <= found ? cfg.rider : 0
let target, carry, spare, echo, ringDelay
function cacheRiders() {
  riders[0].sprite = chair
  for (const r of riders.slice(1))
    r.sprite = stamp(140, 140, () => c.drawImage(pics[r.key], 0, 0, 140, 140))
}
function rumor() {
  if (found === 2) return ''
  return (
    '<div class="rumor">★ ' +
    (found
      ? 'Arcade rumor: the bots carry classified mail.'
      : 'Mall rumor: five in a row wakes the service bell.') +
    '</div>'
  )
}
function updateRiderButton() {
  visible('riders', found > 0)
  if (!found) return
  $('#riders img').src = art[riders[rider].key]
  $('#riders span').textContent = 'RIDER: ' + riders[rider].name.toUpperCase() + ' ▾'
}
function chooseRider() {
  mode = 'riders'
  const cards = riders.map((r, i) => {
    if (i > found)
      return '<div class="mystery"><strong>?</strong><b>CLASSIFIED</b><span>Lady Catherine suspects an arcade bot is hiding something.</span></div>'
    return (
      '<button data-rider="' +
      i +
      '" aria-pressed="' +
      (rider === i) +
      '"><img alt="" src="' +
      art[r.key] +
      '"><strong>' +
      r.name.toUpperCase() +
      '</strong><b>' +
      r.skill +
      '</b><span>' +
      r.desc +
      '</span></button>'
    )
  })
  panel(
    'AFTER HOURS  ★  ' + (found + 1) + ' / 3',
    'PICK A RIDER',
    '<div class="roster">' + cards.join('') + '</div>',
    [['Back', home]]
  )
  id('actions').firstChild.className = 'small'
  document.querySelectorAll('[data-rider]').forEach(
    (b) =>
      (b.onclick = () => {
        rider = cfg.rider = Number(b.dataset.rider)
        save()
        snd('prize')
        home()
      })
  )
  $('[aria-pressed="true"]').focus({ preventScroll: true })
}
function resetSecrets() {
  spare = carry = false
  ringDelay = 0
  target = echo = null
}
function canDash() {
  return reload <= 0 || spare
}
function dashLabel() {
  return rider === 2 ? (spare ? 'DASH ×1' : 'DASH ×2') : '⚡ DASH'
}
function riderDash() {
  if (rider === 1) beep(925, 740, 0.5, 0.12)
  if (rider === 2) {
    echo = { x: p.x, y: p.y, face: p.face, life: 0.32 }
    spare = reload <= 0
    if (!spare) beep(750, 1650, 0.28, 0.11, 0, 'triangle')
  }
  reload = 1.95
}
function drawPower() {
  if (rider === 1 && boost > 0) {
    c.save()
    c.translate(p.x, p.y)
    c.globalAlpha = Math.min(1, boost * 15)
    disk(0, 0, 210, 210, '#ffda292c', 6, gold)
    disk(0, 0, 201, 201, null, 2, '#fff9b0')
    for (let i = 0; i < 9; i++) {
      const angle = age * 2 + (i * 2 * Math.PI) / 9
      cross(210 * Math.cos(angle), 210 * Math.sin(angle), 14, '#fff')
    }
    c.restore()
  }
  if (echo && !reduced) {
    c.save()
    c.globalAlpha = echo.life * 1.6
    c.translate(echo.x, echo.y)
    c.scale(echo.face, 1)
    c.drawImage(riders[2].sprite, -62, -69, 124, 124)
    c.restore()
  }
}
function nearSecret(x, y) {
  const reserved = !found && level ? bell : found === 1 && level === 3 && rider === 1 ? claw : null
  return reserved && norm(x - reserved.x, y - reserved.y) < 144
}
function callBell() {
  if (!level || found || target) return
  target = bell
  ringDelay = 0.45
  beep(1440, 1430, 0.74, 0.13, 0.17)
  beep(2150, 2130, 0.55, 0.08, 0.18)
}
function dropFile(bot) {
  if (found !== 1 || rider !== 1 || level !== 3 || target) return
  target = { x: clamp(bot.x, 120, 1055), y: clamp(bot.y, 252, 602) }
  ringDelay = 0.4
  tell('A BOT DROPPED SOMETHING!', 1.45)
  beep(1050, 1570, 0.21, 0.11)
}
function checkSecrets(dt) {
  if (reload <= 0) spare = false
  if (echo && (echo.life -= dt) <= 0) echo = null
  if (!target || (ringDelay -= dt) > 0 || norm(target.x - p.x, target.y - p.y) > 86) return
  if (target === bell) {
    if (boost > 0) discover(1)
  } else if (target === claw) discover(2)
  else {
    target = claw
    carry = true
    ringDelay = 0.38
    snd('prize')
    tell('DELIVER TO THE CLAW MACHINE!', 2)
  }
}
function discover(i) {
  rider = found = cfg.rider = cfg.found = i
  save()
  resetSecrets()
  const r = riders[i]
  mode = 'discovery'
  visible('toast', false)
  p.inv = 2
  boost = reload = p.spin = p.slide = 0
  p.vx = p.vy = 0
  burst(p.x, p.y, null)
  snd('prize')
  beep(1300, 1290, 0.75, 0.12, 0.28)
  panel(
    i === 1 ? '★ SECRET RIDER ★' : '★ TOP SECRET RIDER ★',
    i === 1 ? 'LADY CATHERINE' : 'SERENA',
    '<div class="reveal"><img src="' +
      art[r.key] +
      '" alt=""><div><b>' +
      r.skill +
      '</b><span>' +
      r.desc +
      '</span></div></div><p>' +
      r.quote +
      '</p>',
    [
      [
        'TAKE OVER!',
        () => {
          hidePanel()
          mode = 'run'
          tell(r.skill.toUpperCase() + '!', 1.7)
          snd('boost')
        },
      ],
    ]
  )
}
function paw() {
  disk(0, 6, 12, 9, '#9f054c')
  for (const [x, y] of [
    [-13, -4],
    [-5, -10],
    [5, -10],
    [13, -4],
  ])
    disk(x, y, 4, 5, '#9f054c')
}
function drawSecret() {
  if (!target) return
  const { x, y } = target,
    near = norm(p.x - x, p.y - y) < 140
  const tint = target === bell ? gold : '#ff9adb'
  c.save()
  c.translate(x, y)
  const bob = reduced ? 0 : Math.sin(age * 5) * 4
  disk(0, 10, 51 + bob, 30 + bob, tint + '55', 4, tint)
  c.translate(0, bob)
  if (near) c.globalAlpha = 0.58
  if (target === bell) {
    box(-5, -41, 10, 19, 3, gold, 4)
    box(-13, -46, 26, 10, 5, '#fff699', 4)
    disk(0, 0, 36, 29, '#ff9d17', 5)
    disk(-3, -4, 30, 23, gold)
    disk(-13, -14, 9, 5, '#fff9bf')
    box(-42, 2, 84, 14, 7, '#9f123b', 5)
    box(-34, 6, 68, 4, 2, '#ff8687')
  } else if (target === claw) {
    disk(0, -6, 38, 38, pink, 5)
    disk(0, -6, 32, 32, '#ffefd0', 3)
    c.save()
    c.translate(0, -6)
    c.scale(1.5, 1.5)
    paw()
    c.restore()
  } else {
    c.rotate(-0.12)
    box(-42, -32, 84, 57, 7, gold, 5)
    poly([-40, -29, 0, 4, 40, -29], '#ffbf2c', 4)
    disk(0, 1, 21, 21, '#ff7083', 3)
    paw()
  }
  c.globalAlpha = 1
  cross(40, -33, 11 + bob, '#fff')
  cross(-47, -15, 8 - bob, '#fff')
  c.restore()
  if (target === bell) word(near ? 'DASH!' : '', x, y + 69, 34, gold)
  else if (carry) word('DROP OFF', x, y + 68, 31, '#ffd0f3')
}
