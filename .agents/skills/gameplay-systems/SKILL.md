---
name: gameplay-systems
description: Design and implement player, vehicle, interaction and wanted-level gameplay rules for Big Theft Car.
---

# Gameplay Systems Skill

Use for player movement, vehicles, vehicle theft, interactions, traffic and police gameplay.

## Process
1. Read `AGENTS.md`, `OKF.md` and `docs/GAME_DESIGN.md`.
2. Identify state ownership before coding.
3. Express gameplay rules as typed domain functions where practical.
4. Preserve the invariant that the player is on foot or in exactly one vehicle.
5. Validate interaction range, occupancy, speed and collision-safe exit rules.
6. Add deterministic tests for valid and rejected transitions.
7. Update design docs when player-visible behavior changes.

## Vehicle checklist
- Entry requires an unoccupied vehicle in interaction range.
- Exit requires safe speed and a clear adjacent position.
- Player and vehicle occupancy update atomically.
- Definitions come from the central five-entry catalogue.
- Theft events are explicit so a wanted system can subscribe later.
- Switching vehicles never leaves the player attached to the previous one.

Avoid putting all rules in Phaser callbacks, duplicating catalogue definitions, using screen coordinates for world distance, or implying police AI exists before implementation.
