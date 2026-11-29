# Big Theft Car

A playable browser prototype for an original 2D top-down open-world driving game.

## Milestone 1 — Playable City Foundation

- **World:** New Rotterdam, 3200 × 2400 world units.
- **Camera:** bounded follow camera; the city is larger than the viewport.
- **Map:** minimap and expanded map; click/tap the map to set a waypoint.
- **Starting state:** player begins inside the Thief Car.
- **Vehicles:** Thief Car, Police Cruiser, Taxi, Civilian Sedan A and Civilian Sedan B.
- **Vehicle loop:** drive, stop, exit, walk to an unoccupied car and press E to steal/enter it.
- **Collision:** buildings block the player and vehicles; exiting requires a low speed and a clear side.
- **HUD:** vehicle/status, speed, map, waypoint and interaction feedback.

## Controls

| Key | Action |
|---|---|
| W / ↑ | Accelerate / walk north |
| S / ↓ | Brake, reverse / walk south |
| A / ← | Steer left / walk west |
| D / → | Steer right / walk east |
| E | Exit vehicle / enter nearby vehicle |
| M or Tab | Open/close map |
| Esc | Pause/resume |

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Validation:

```bash
npm run typecheck
npm test
npm run build
```

## Architecture

- Phaser 3 owns the real-time world and simulation.
- React renders the HUD and map overlays.
- Pure TypeScript domain helpers define world dimensions and minimap transforms.
- Vitest covers coordinate conversion and the initial vehicle catalogue.

## Current limitations

This milestone is a playable foundation, not a complete GTA-like game. There is no traffic simulation, pedestrian AI, wanted system, police pursuit, mission campaign, sound, save system or mobile touch controller yet. Vehicles are parked; only the player-driven vehicle moves. Art is drawn with original geometric placeholders.

See [AGENTS.md](AGENTS.md), [OKF.md](OKF.md), [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
