const fs = require('node:fs')
const text = (p) => fs.readFileSync(p, 'utf8')
const data = (p, type) =>
  'data:' + type + ';base64,' + fs.readFileSync('assets/' + p).toString('base64')
const phaser = text('vendor/phaser.min.js')
  .replace(/<\/script/gi, '<\\/script')
  .replace(/\/\/# sourceMappingURL=.*/g, '')
const bits = {
  css: text('src/styles.css').replace(/@@(text|pixel)@@/g, (_, s) => data(s + '.woff2', 'font/woff2')),
  art: JSON.stringify(
    Object.fromEntries(
      ['splash', 'mall', 'chair', 'food', 'arcade', 'catherine', 'serena'].map((n) => [
        n,
        data(n + '.png', 'image/png'),
      ])
    )
  ),
  audio: data('skid.mp3', 'audio/mpeg'),
  phaser,
  script: ['vendor/shwimp-scores', ...['audio', 'draw', 'game', 'mall', 'secrets', 'boot'].map((n) => 'src/' + n)]
    .map((n) => text(n + '.js'))
    .join('\n;\n'),
  notices: [
    'NOTICE.md',
    'LICENSE',
    'licenses/phaser.txt',
    'licenses/nunito.txt',
    'licenses/jersey.txt',
    'licenses/shwimp-scores.txt',
  ]
    .map((file) => file + '\n\n' + text(file))
    .join('\n')
    .replaceAll('-->', '-- >'),
}
new Function(bits.script)
fs.mkdirSync('dist', {recursive: true})
fs.writeFileSync(
  'dist/index.html',
  text('src/page.html').replace(/@@(\w+)@@/g, (_, k) => bits[k])
)
