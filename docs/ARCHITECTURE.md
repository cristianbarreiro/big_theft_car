# Architecture — Big Theft Car

## Runtime layers
### Phaser game runtime
Owns real-time simulation: scene lifecycle, update loop, world/map and collision bodies, player movement, vehicle instances and occupancy, camera follow/bounds, gameplay input.

### React presentation
Owns HUD, pause/settings screens, minimap/full-map overlay and accessible controls. React receives snapshots/events at a controlled cadence; it must not render sprites or update on every animation frame.

### Pure domain modules
Prefer plain TypeScript for vehicle catalogue/handling, player-vehicle transitions, world bounds, map transforms, interaction eligibility and safe exit-position selection. Keep these independently testable where practical.

## Coordinate conventions
- Origin at top-left; +X east, +Y south.
- World size: 3200 × 2400 units.
- Screen coordinates derive from camera transforms; never use screen coordinates for world-distance gameplay checks.
- Minimap transforms share the same world rectangle; pointer-derived waypoints are clamped to it.

## Suggested boundaries
- `game/scenes`: Phaser lifecycle/scenes.
- `game/world`: bounds, map layout, collision geometry, markers.
- `game/entities`: player and vehicle entities.
- `game/systems`: input, interaction, traffic, wanted and mission systems.
- `domain`: pure types, transition functions and rules.
- `ui`: React HUD, menus and map overlays.
- `state`: low-frequency application state.
- `assets`: original/appropriately licensed assets.

## State ownership
Phaser owns mutable high-frequency simulation state. React gets immutable snapshots/events at a bounded cadence. Avoid two mutable sources of truth for position or vehicle occupancy.

## Occupancy invariant
Player is either on foot or in exactly one vehicle. A vehicle is unoccupied or occupied by the player. Enter/exit are atomic transitions. Reject entry outside interaction range or into occupied vehicles. Safe exit point must not overlap blocked geometry.

## Performance and resilience
Use delta-time-safe movement and clamp large deltas after tab suspension. Avoid per-frame React updates and unnecessary allocations. Keep collision/interaction checks local. Handle resize, device pixel ratio and page visibility.

## Persistence (future)
Use a versioned schema and validate local save data before loading.
