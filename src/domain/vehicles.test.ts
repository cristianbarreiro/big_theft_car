import { describe, expect, it } from 'vitest';
import { getVehicleDefinition, VEHICLE_CATALOGUE } from './vehicles';

describe('initial vehicle catalogue', () => {
  it('contains exactly the five agreed vehicle types', () => {
    expect(VEHICLE_CATALOGUE.map((vehicle) => vehicle.id)).toEqual([
      'thief-car', 'police-cruiser', 'taxi', 'civilian-sedan-a', 'civilian-sedan-b',
    ]);
  });

  it('provides distinct vehicle handling values', () => {
    expect(getVehicleDefinition('thief-car').maxSpeed).toBeGreaterThan(getVehicleDefinition('taxi').maxSpeed);
    expect(getVehicleDefinition('police-cruiser').handling).toBeLessThan(getVehicleDefinition('thief-car').handling);
  });
});
