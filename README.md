# LÂMINA ARCANA — The Seal of the Abyss

2D side-scrolling action RPG in the style of *Magic Rampage*: closed stages with
floors, ladders, pits, locked doors, false walls, destructible crates/barrels/chests
and backtracking, elemental builds, secrets, star rankings and bosses.

Art is **100% procedural** (sprites, animations, environments, effects) and audio
is synthesized in real time — no external images or sounds, so the site is light,
works offline and installs on phones.

## Content

- **3 classes**: Warrior (Seismic Slam), Mage (Fire Orb), Rogue (Knife Rain, double jump).
- **10 stages**: Forgotten Graveyard, Ice Halls, Corrupted Forest, Bone Catacombs,
  Gravedigger's Crypt, Bone Bridges, Sunken Gardens, Hall of Mirrors, Corridor of Souls,
  Throne of the Abyss.
- **Bosses** only on stages 5 and 10.
- **11 enemies** (melee, flyers, ranged, hoppers, elites).
- **19 weapons** in 4 rarities, with trajectory (straight / arc / orb), element and heavy flag.
- **9 armors** and **8 rings**, with elemental synergy (+75% damage and defense + immunity).
- **Progression**: XP, levels, attributes, gold, potions, backpack, chests, shop between stages.
- **Touch controls** + keyboard, auto-save, full screen.

## Controls

| Action | Keyboard |
|---|---|
| Move | `A` / `D` or arrows |
| Jump | `Space`, `W` or `Z` (Rogue jumps 2×) |
| Throw | `J` or `X` (hold to charge) |
| Skill | `K` or `C` |
| Health / mana potion | `1` / `2` |
| Backpack | `I` or `Tab` |
| Pause | `Esc` or `P` |

## Run locally

```bash
node scripts/servir.js      # http://localhost:8080
# or just open index.html
```

## Build

```bash
npm run web                 # copy web assets to www/
npm run apk                 # Android APK
npm run dist:deb            # Linux .deb
npm run dist:win            # Windows installer
```

## License

MIT
