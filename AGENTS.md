# Agent Instructions — Big Theft Car

## Mission
Build an original browser-based 2D top-down open-world game. Classic top-down sandbox games are broad inspiration only. Do not copy GTA 2 maps, sprites, names, audio, missions, UI or other protected expression.

## Mandatory workflow
1. Inspect existing code and relevant docs before modifying anything.
2. Use strict TypeScript and explicit domain types; avoid `any`.
3. Phaser owns real-time world rendering/simulation. React is for HUD, menus and map overlays, not per-frame game rendering.
4. Keep world dimensions, spawn points, vehicle definitions and map markers data-driven.
5. Add/update tests for gameplay rules and edge cases.
6. Run typecheck, tests and production build when available; report commands not run.
7. Never claim a feature works merely because files were created. Separate implemented, tested and planned.
8. Do not add online accounts, backend services, analytics or multiplayer without an explicit decision.

## World and vehicle requirements
- Initial world bounds: **3200 × 2400 world units**. Camera follows player and clamps to these bounds.
- Provide a minimap and larger navigation view representing the full world, player position and heading; waypoint selection is desired.
- Exactly five initial vehicle definitions: Thief Car, Police Cruiser, Taxi, Civilian Sedan A and Civilian Sedan B.
- Player starts occupying the Thief Car.
- Player can stop, exit safely, walk, approach another vehicle and enter/steal it.
- Prevent entering distant/occupied vehicles; exiting must not place the player inside obstacles.
- Theft events should be explicit so a future wanted system can subscribe; do not imply police AI is already implemented.

## Engineering constraints
- Use delta-time-safe simulation; clamp large frame deltas after tab suspension.
- Separate input, simulation, world, entities, rendering and UI.
- Centralize tuning constants and use world coordinates for gameplay calculations.
- Keep interaction/collision checks local as entity counts grow.
- Handle resize, device pixel ratio and browser visibility changes.
- Version and validate saved data when persistence is added.

## Review checklist
- Player still starts in the Thief Car and roster remains five vehicle definitions.
- Camera/world bounds and minimap transforms work at all edges and viewport aspect ratios.
- Vehicle occupancy is consistent; no distant entry or unsafe exit.
- Controls and prompts are clear; tests cover new behavior.
- README accurately describes implementation status.

## Communication
Summarize changed files, player-visible behavior, tests/results, limitations and next recommended task. Avoid unrelated refactors.
