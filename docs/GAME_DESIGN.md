# Game Design — Big Theft Car

## High concept
An original single-player browser game about exploring a continuous city from a top-down view, driving vehicles, leaving the car on foot and taking other vehicles. The first goal is an immediate, readable arcade loop and a city that feels larger than one screen.

## World and navigation
New Rotterdam is **3200 × 2400 world units**. These are simulation coordinates, independent of viewport size. The browser shows only a portion of the city. A camera follows the player and clamps at all four world edges.

The minimap represents the full city and shows roads, player location and heading. A larger map view should allow inspection and waypoint placement. The initial layout contains a connected road network, intersections, building footprints, sidewalks, open areas and landmarks. Collision geometry must match visible blocked areas. Districts are visual zones inside one continuous map.

## Starting state and vehicle loop
The player starts already seated in the **Thief Car**, parked at a safe street-side spawn. Core loop:
1. Drive through the city.
2. Brake and stop near another vehicle.
3. Press interaction to exit.
4. Walk within interaction range of an unoccupied vehicle.
5. Interact to enter it; entering a non-player vehicle counts as stealing.
6. Drive away in the newly occupied vehicle.

Reject distant or occupied vehicle entry. Exiting must place the player beside the vehicle at a collision-safe point. Do not allow exiting above a safe speed. The player can re-enter a vehicle. Player and vehicle occupancy updates must be atomic.

## Initial vehicle catalogue
| ID | Display name | Role | Handling |
|---|---|---|---|
| thief-car | Thief Car | Starting/player vehicle | Balanced, responsive |
| police-cruiser | Police Cruiser | Police type / stealable | Stable, heavier |
| taxi | Taxi | Civilian / stealable | Average |
| civilian-sedan-a | Civilian Sedan A | Civilian / stealable | Average |
| civilian-sedan-b | Civilian Sedan B | Civilian / stealable | Different acceleration/top speed |

Exactly five vehicle definitions in the first roster. Multiple instances may exist.

## Initial controls proposal
| Input | On foot | In vehicle |
|---|---|---|
| W / ↑ | Walk north | Accelerate |
| S / ↓ | Walk south | Brake / reverse |
| A / ← | Walk west | Steer left |
| D / → | Walk east | Steer right |
| E | Enter nearby vehicle | Exit when stopped |
| M / Tab | Toggle map | Toggle map |
| Esc | Pause | Pause |

Prevent browser scrolling for gameplay keys while canvas is focused. Configurable bindings can come later.

## Acceptance criteria for first playable milestone
- City extends beyond the visible browser viewport.
- World bounds are exactly 3200 × 2400 and camera respects them.
- Camera follows player and remains inside world.
- Minimap transforms all four world corners correctly.
- Player starts inside Thief Car.
- Other four vehicle types appear with sensible spacing.
- Player can stop, exit safely, walk and enter another unoccupied vehicle.
- Occupancy state cannot contradict itself.
- Core game requires no backend.
- Unit tests cover bounds, vehicle entry/exit and nearby-vehicle interaction.

## Later systems (not part of foundation by default)
Wanted level, police pursuit AI, traffic and pedestrian simulation, missions, money, vehicle damage, save slots and audio.
