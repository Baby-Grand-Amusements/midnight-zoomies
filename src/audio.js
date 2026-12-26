const $ = (q) => document.querySelector(q),
  tune = $('#tune')
const cfg = { best: 0, most: 0, music: 36, effects: 65 }
try {
  Object.assign(cfg, JSON.parse(localStorage.getItem('shwimp-zoomies-v1')))
} catch {}
function save() {
  try {
    localStorage.setItem('shwimp-zoomies-v1', JSON.stringify(cfg))
  } catch {}
}
let ctx, fx
function levels() {
  tune.volume = cfg.music / 100
  if (fx) fx.gain.setTargetAtTime(cfg.effects / 100, ctx.currentTime, 0.02)
  if (!cfg.music) tune.pause()
}
function unlock() {
  try {
    if (!ctx) {
      ctx = new AudioContext()
      fx = ctx.createGain()
      fx.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  } catch {}
  levels()
  if (cfg.music && tune.paused && !document.hidden) tune.play().catch(() => {})
}
function beep(start, end, d = 0.12, vol = 0.08, delay = 0, type = 'sine') {
  if (!ctx || !fx || !cfg.effects) return
  let t = ctx.currentTime + delay,
    o = ctx.createOscillator(),
    g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(start, t)
  o.frequency.exponentialRampToValueAtTime(end, t + d)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.connect(g)
  g.connect(fx)
  o.start(t)
  o.stop(t + d + 0.02)
}
function snd(k, n = 0) {
  const b = beep
  switch (k) {
    case 'can':
      b(185, 54, 0.17, 0.26)
      for (let i = 0; i < 4; i++)
        b(1000 + Math.random() * 1400, 500 + Math.random() * 680, 0.16, 0.06, i * 0.035, 'triangle')
      b(440 + 65 * n, 850 + 80 * n, 0.2, 0.095, 0.06)
      break
    case 'boost':
      b(95, 1200, 0.35, 0.15, 0, 'triangle')
      b(480, 100, 0.31, 0.12, 0.08)
      break
    case 'bump':
      b(330, 100, 0.12, 0.13)
      break
    case 'zap':
      b(380, 70, 0.32, 0.11, 0, 'sawtooth')
      b(750, 120, 0.33, 0.13, 0.085, 'triangle')
      break
    case 'bot':
      b(800, 790, 0.09, 0.09)
      b(590, 570, 0.16, 0.075, 0.12)
      break
    case 'prize':
      for (let i = 0; i < 5; i++) b(540 + i * 134, 970 + i * 143, 0.23, 0.1, i * 0.075)
      break
    case 'end':
      b(570, 130, 0.65, 0.11, 0, 'triangle')
      b(350, 100, 0.6, 0.09, 0.23)
      break
    case 'tick':
      b(940, 810, 0.08, 0.1)
      break
    default:
      b(570, 1030, 0.12, 0.1)
      b(860, 540, 0.11, 0.06, 0.06)
  }
}
