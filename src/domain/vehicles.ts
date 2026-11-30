export type VehicleId =
  | 'thief-car'
  | 'police-cruiser'
  | 'taxi'
  | 'civilian-sedan-a'
  | 'civilian-sedan-b';

export interface VehicleDefinition {
  id: VehicleId;
  name: string;
  color: number;
  maxSpeed: number;
  acceleration: number;
  handling: number;
  role: 'player' | 'police' | 'civilian';
}

export const VEHICLE_CATALOGUE: readonly VehicleDefinition[] = [
  { id: 'thief-car', name: 'Thief Car', color: 0xb74338, maxSpeed: 330, acceleration: 230, handling: 2.8, role: 'player' },
  { id: 'police-cruiser', name: 'Police Cruiser', color: 0xe8e9e9, maxSpeed: 305, acceleration: 205, handling: 2.35, role: 'police' },
  { id: 'taxi', name: 'Taxi', color: 0xe6b832, maxSpeed: 285, acceleration: 190, handling: 2.65, role: 'civilian' },
  { id: 'civilian-sedan-a', name: 'Civilian Sedan A', color: 0x4c91a8, maxSpeed: 275, acceleration: 175, handling: 2.45, role: 'civilian' },
  { id: 'civilian-sedan-b', name: 'Civilian Sedan B', color: 0x71956c, maxSpeed: 300, acceleration: 200, handling: 2.2, role: 'civilian' },
] as const;

export function getVehicleDefinition(id: VehicleId): VehicleDefinition {
  const definition = VEHICLE_CATALOGUE.find((vehicle) => vehicle.id === id);
  if (!definition) throw new Error(`Unknown vehicle: ${id}`);
  return definition;
}
