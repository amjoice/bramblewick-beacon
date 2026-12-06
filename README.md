# bramblewick-beacon

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/amjoice/bramblewick-beacon/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/amjoice/bramblewick-beacon/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Bramblewick Beacon: The Fog Bell — a point and click adventure. One foggy night to relight the lamp and ring the bell before the dawn ferry reaches the rocks. Walk with a click, use LOOK / USE / TALK, talk to Old Marrow (he remembers what you did), bribe Biscuit the cat, and solve the night from the story the logbook tells. Keyboard: L/U/T verbs, arrows or WASD to walk, Space to advance, H hint, M sound. All art and sound are generated in code; the game plays offline from static files.

## Run it

```sh
python3 -m http.server 8123 --directory game
# then open http://127.0.0.1:8123/index.html
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=wab5mbny&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
