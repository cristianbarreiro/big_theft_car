import { describe, expect, it } from 'vitest';
import { clampToWorld, miniMapToWorld, worldToMiniMap, WORLD } from './world';

describe('world coordinate helpers', () => {
  it('keeps positions inside the initial world rectangle', () => {
    expect(clampToWorld({ x: -10, y: 2500 })).toEqual({ x: 0, y: WORLD.height });
  });

  it('maps world corners to minimap corners', () => {
    expect(worldToMiniMap({ x: 0, y: 0 }, 300, 225)).toEqual({ x: 0, y: 0 });
    expect(worldToMiniMap({ x: WORLD.width, y: WORLD.height }, 300, 225)).toEqual({ x: 300, y: 225 });
  });

  it('converts minimap points back to world coordinates', () => {
    expect(miniMapToWorld({ x: 150, y: 112.5 }, 300, 225)).toEqual({ x: 1600, y: 1200 });
  });

  it('clamps clicks outside the minimap', () => {
    expect(miniMapToWorld({ x: 500, y: -20 }, 300, 225)).toEqual({ x: WORLD.width, y: 0 });
  });
});
