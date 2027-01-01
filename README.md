# Shwimp’s Midnight Zoomies

The mall is closed. Shwimp has found a rolling office chair. Catherine will be seeing the incident report.

**[Play Midnight Zoomies](https://baby-grand-amusements.github.io/midnight-zoomies/)** · [Download for offline play](https://github.com/dills122/midnight-zoomies/releases/latest/download/midnight-zoomies.html) · [Deployment status](https://github.com/dills122/midnight-zoomies/actions/workflows/pages.yml)

[![Shwimp racing through the arcade past pinball bumpers, a cleaning bot and a runaway cart](docs/arcade.png)](https://baby-grand-amusements.github.io/midnight-zoomies/)

Roll into tuna towers, dodge cleaning bots and see how much trouble you can cause before closing time. A desktop or landscape tablet gives you more room to steer. The clock starts when you move.

## Mall Run

Choose any floor or play all three in order. Each lasts 40 seconds. Smash the target number of tuna towers, then chase a high score until the buzzer. A cleared floor offers a shortcut to the next one. Each floor saves its own best score and tower count when browser storage is available.

- **Cart Attack · 26 towers**. Orange arrows warn of a runaway shopping cart. Leave its lane or dash through the cart for 500 points.
- **Soda Slide · 32 towers**. Carts keep coming, and fizzy pink spills can send you skidding. Carts and spills break your combo on contact.
- **Pinball Panic · 38 towers**. Star bumpers bounce you across the arcade without breaking your streak. Watch for pairs of carts coming from opposite sides.

Dash through a spill or bumper for 250 points. Zoomies also lets you smash hazards. The invincibility window gets shorter on higher floors.

**Classic** keeps the original 60-second round with bots alone. Aim for 30 towers to win or 55 for Total Mayhem.

## After-hours secrets

Listen for a bell in Mall Run. The rumor in **How to play** changes as you find secrets. A discovery pauses the clock and lets the new rider take over the current round. The **Rider** button then appears on the title screen. You can use any discovered rider in Classic or on any floor.

Your browser remembers discoveries and the last rider you picked when local storage is available. Moving or renaming the standalone file, switching browsers, clearing site data or using a private window can affect saved progress.

<details>
<summary>Show both secret routes (spoilers)</summary>

1. As Shwimp, chain five towers on any Mall Run floor. Dash through the golden service bell below the escalator. Lady Catherine takes over. Her golden dash ring launches nearby bots.
2. Take Catherine to Pinball Panic. Launch a bot and retrieve the yellow envelope it drops. Bring the envelope to the paw under the claw machine. Serena takes over. Use her second dash before the first one finishes recharging, steering between bursts.

</details>

## Controls and scoring

- Click or tap a tower to roll toward it. For continuous steering, hold down the mouse button or drag your finger across the floor. The arrow keys and WASD work too.
- Press **Space** or **Shift**, double-tap, or use the turquoise **Dash** button for a burst of speed. You can dash again after about two seconds.
- Hit towers in quick succession to build a multiplier up to ×5. A streak of five triggers a burst of Zoomies with double points and protection from bots. Gold tins are worth double.
- The cleaning bots telegraph their rush with a red line. A hit spins you around and breaks the combo. Dash into a bot to launch it into more towers. King Vac is worth 1,250 points.
- Use **P**, **Escape** or the pause button for a break. The title screen and pause menu have separate music and sound-effect controls.

## High scores

Every floor and Classic has a public scoreboard for today, this week and all time. Your results appear beside the top five, and **High scores** on the floor picker shows the top ten.

- **A name is optional.** The game asks after your first round worth posting, never before you play. Choose **Skip** and the score stays on your device.
- **Everyone can see your name and scores**, so don't use your full name. **Change name** on the results screen also lets you remove all your scores.
- **One name works in every game** on this site that shares these scoreboards.
- **The game plays the same without a connection.** Your own bests are always kept on your device. A round that started online and couldn't be posted is sent the next time you open the game, if that is within a day.

The game contacts `scores.shwimp.dev` when it shows a scoreboard, starts a round or posts a score. If you choose a name, the service stores that name, your best scores, and your rounds from the last 7 days. It also keeps a scrambled fingerprint of your network and browser type for 30 days, to limit spam and to recognize you if you clear your browser. It never stores your network address.

## Play offline

Download [midnight-zoomies.html](https://github.com/dills122/midnight-zoomies/releases/latest/download/midnight-zoomies.html) and open it directly in a modern browser. All three floors, Classic mode, secret riders, artwork, music, fonts and license notices are included in the file. Only the public scoreboards need a connection.

## Build from source

Use Node.js 22 and npm. The project includes Phaser, the scoreboard library, both fonts, and all game assets. No API keys or external services are needed.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run check
```

Open **dist/index.html** in a modern browser. You can copy this single file anywhere and play offline. Run `npm run build` to regenerate it after changes.

## Project guide

- `src/page.html` and `src/styles.css` define the menus and controls around a 1200 × 800 Phaser canvas.
- `src/boot.js` handles input and the frame loop. `src/game.js` handles steering, scoring, collisions and game states.
- `src/mall.js` defines the floors, hazards and the high score screen. `src/secrets.js` handles discoveries and rider abilities.
- `src/draw.js` renders the game. `src/audio.js` controls the soundtrack and synthesizes effects.
- `vendor/shwimp-scores.js` is a built copy of the scoreboard library, which has its own repository. To update it, run `npm run build` there and copy `dist/shwimp-scores.js` here. That repository's browser tests also play this game.
- `build.cjs` packages the standalone HTML. `check.cjs` validates its scripts, embedded assets and notices.

[GitHub Actions](.github/workflows/pages.yml) runs the checks on pull requests to `main`. Pushes to `main` and manual runs on that branch also deploy `dist/` to GitHub Pages.

## License and credits

The [MIT license](LICENSE) covers the original game code and build scripts. **Artwork, character designs, screenshots, music and dialogue are excluded.** See [NOTICE.md](NOTICE.md) for the asset terms, credits and separate licenses for Phaser, shwimp-scores, Jersey 10 and Nunito.
