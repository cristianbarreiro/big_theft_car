export const WORLD = {
  width: 3200,
  height: 2400,
} as const;

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function clampToWorld(point: Point): Point {
  return {
    x: Math.max(0, Math.min(WORLD.width, point.x)),
    y: Math.max(0, Math.min(WORLD.height, point.y)),
  };
}

export function worldToMiniMap(point: Point, mapWidth: number, mapHeight: number): Point {
  return {
    x: (point.x / WORLD.width) * mapWidth,
    y: (point.y / WORLD.height) * mapHeight,
  };
}

export function miniMapToWorld(point: Point, mapWidth: number, mapHeight: number): Point {
  return clampToWorld({
    x: (point.x / mapWidth) * WORLD.width,
    y: (point.y / mapHeight) * WORLD.height,
  });
}

export function circleIntersectsRect(point: Point, radius: number, rect: Rect): boolean {
  const nearestX = Math.max(rect.x, Math.min(point.x, rect.x + rect.width));
  const nearestY = Math.max(rect.y, Math.min(point.y, rect.y + rect.height));
  const dx = point.x - nearestX;
  const dy = point.y - nearestY;
  return dx * dx + dy * dy < radius * radius;
}
