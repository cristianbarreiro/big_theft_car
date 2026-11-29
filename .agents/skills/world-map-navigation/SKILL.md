---
name: world-map-navigation
description: Build the bounded New Rotterdam world, camera, minimap and waypoint navigation.
---

# World Map & Navigation Skill

Use for city layout, world bounds, camera, minimap, full map and waypoints.

## Invariants
- World rectangle: x=0, y=0, width=3200, height=2400.
- Coordinates are world units, not CSS pixels.
- Initial city is one continuous explorable scene.
- Camera follows player and clamps to world bounds.
- Minimap maps all four world corners consistently.
- Waypoints are clamped to the world rectangle.

## Process
1. Read `AGENTS.md`, `OKF.md` and `docs/ARCHITECTURE.md`.
2. Keep map layout data separate from rendering.
3. Ensure roads connect and buildings block movement.
4. Test camera behavior at all four world edges and on wide/tall viewports.
5. Test minimap coordinate conversion at corners and center.
6. Ensure the map overlay releases gameplay controls when closed.

The city must visibly extend beyond a normal browser viewport; minimap/full map provides orientation while driving.
