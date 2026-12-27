const assert = require('node:assert/strict')
const fs = require('node:fs')
const { Script } = require('node:vm')

const html = fs.readFileSync('dist/index.html', 'utf8')
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
assert.equal(scripts.length, 3, 'Expected artwork, Phaser and game scripts')
for (const [i, match] of scripts.entries()) {
  new Script(match[1], { filename: 'inline-' + i + '.js' })
}
assert.ok(!/@@\w+@@/.test(html), 'Unfilled template placeholder')
const art = JSON.parse(scripts[0][1].replace(/^const art=/, ''))
for (const image of ['splash', 'chair', 'mall', 'food', 'arcade', 'catherine', 'serena']) {
  assert.ok(art[image]?.startsWith('data:image/png;base64,iVBOR'), 'Missing image for ' + image)
}
assert.ok(html.includes('data:audio/mpeg;base64,'), 'Missing soundtrack')
assert.equal(html.split('data:font/woff2;base64,').length - 1, 2, 'Missing fonts')
assert.ok(scripts[2][1].includes(fs.readFileSync('vendor/shwimp-scores.js', 'utf8')), 'Missing scoreboards')
for (const file of [
  'NOTICE.md',
  'LICENSE',
  'licenses/phaser.txt',
  'licenses/nunito.txt',
  'licenses/jersey.txt',
  'licenses/shwimp-scores.txt',
]) {
  const notice = fs.readFileSync(file, 'utf8').replaceAll('-->', '-- >')
  assert.ok(html.includes(file + '\n\n' + notice), 'Missing embedded notice for ' + file)
}
console.log('Checked scripts, embedded artwork, audio, fonts, scoreboards and notices.')
