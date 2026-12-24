# ISLAND '83 — Chapter One · Season Three

An original single-player Battle Royale fan game inspired by Fortnite Chapter 1 Season 3. It uses original low-poly models, map geometry and code. It is not an official Epic Games product and does not include Epic's original assets.

## Run the game (offline)
1. Download this repository as a ZIP using GitHub's **Code → Download ZIP**.
2. Extract the entire ZIP. Keep the `vendor` folder beside `index.html`.
3. Open `index.html` in a current Chrome or Firefox browser.
4. Click **PLAY**. No server, CDN or internet connection is needed after download.

The game uses the bundled Three.js r160 browser build. See `THREE-LICENSE.txt` for its MIT license.

## Controls
- WASD — move
- Mouse — look / aim
- Left mouse — fire
- Right mouse — aim
- Space — jump / leave the Battle Bus
- Shift — sprint
- R — reload
- E — open a chest / collect loot
- 1–6 — switch weapons
- Q / X / C — build wall / floor / ramp
- F — use shield potion
- M — open the map
- Esc — pause / release the mouse

## Included improvements
- Camera boom collision against terrain and buildings.
- Player and bot collision around building footprints.
- Swept projectile checks to reduce missed hits between frames.
- Shots are blocked by buildings; bots require line of sight.
- Built walls block movement; built floors and ramps can support the player.
- Season 3-era loadout includes the Hand Cannon and Hunting Rifle.
