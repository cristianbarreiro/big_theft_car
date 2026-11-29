# OKF — Operating Knowledge File

The project-level source of truth for product decisions. Update this file when a decision changes.

## Product
- Name: **Big Theft Car**.
- Platform: browser, desktop-first and responsive.
- Genre: 2D top-down open-world arcade driving/action, single-player initially.
- Original art, names, map and missions; no copied GTA assets or protected expression.

## Initial world
- City: New Rotterdam (fictional).
- Bounds: **3200 × 2400 world units**.
- Camera: bounded follow camera.
- Navigation: minimap/full-map view with player marker, heading and waypoint capability.
- Map: continuous connected road network, intersections, building blocks, sidewalks/open areas and landmarks. Buildings block movement. No district loading screens.

## Initial vehicle catalogue — exactly five definitions
1. **Thief Car** — player starter, balanced handling.
2. **Police Cruiser** — police vehicle type, also enterable/stealable.
3. **Taxi** — civilian vehicle, enterable/stealable.
4. **Civilian Sedan A** — civilian vehicle, enterable/stealable.
5. **Civilian Sedan B** — civilian vehicle, enterable/stealable, slightly different handling.

Player starts **inside Thief Car**. Core loop: drive → stop → exit → walk → approach another vehicle → interact/steal → drive. Wanted level may later respond to theft; do not claim a police pursuit system in the foundation stage.

## Architecture baseline
- TypeScript + Vite.
- Phaser 3: world rendering, camera, real-time simulation and arcade collisions.
- React: HUD, menus, map overlays; not per-frame game rendering.
- Zustand only for low-frequency shared UI state where useful.
- Vitest for unit tests; Playwright for browser smoke/E2E.
- Tiled-compatible authored map data where useful; placeholder geometric art is acceptable early.

## Non-goals for first milestone
Multiplayer, online economy, accounts, infinite procedural world, full combat/weapon system, campaign and gang territory system, advanced police AI.

## Decision log
| ID | Decision | Status |
|---|---|---|
| D-001 | World dimensions 3200 × 2400 | Accepted |
| D-002 | Start inside Thief Car | Accepted |
| D-003 | Initial five-vehicle roster as listed | Accepted |
| D-004 | Top-down bounded follow camera | Accepted |
| D-005 | Minimap and navigable full map are core | Accepted |
| D-006 | Phaser world + React UI | Proposed baseline |
