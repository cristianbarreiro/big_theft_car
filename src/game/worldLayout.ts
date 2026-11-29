import type { Rect } from '../domain/world';

export const BUILDINGS: Rect[] = [];
for (let row = 0; row < 4; row += 1) {
  for (let column = 0; column < 6; column += 1) {
    BUILDINGS.push({
      x: 70 + column * 510,
      y: 70 + row * 560,
      width: 255 + ((row + column) % 2) * 35,
      height: 270 + ((row * 2 + column) % 3) * 25,
    });
  }
}

export const ROADS = {
  vertical: [445, 955, 1465, 1975, 2485, 2995],
  horizontal: [420, 980, 1540, 2100],
} as const;

export const VEHICLE_SPAWNS = [
  { id: 'thief-car', x: 445, y: 420, angle: 0 },
  { id: 'police-cruiser', x: 955, y: 420, angle: Math.PI },
  { id: 'taxi', x: 1465, y: 980, angle: 0 },
  { id: 'civilian-sedan-a', x: 1975, y: 1540, angle: Math.PI / 2 },
  { id: 'civilian-sedan-b', x: 2485, y: 2100, angle: Math.PI },
] as const;
