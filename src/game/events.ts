import Phaser from 'phaser';

export interface GameSnapshot {
  x: number;
  y: number;
  heading: number;
  inVehicle: boolean;
  vehicleName: string;
  speed: number;
  nearbyVehicle: string | null;
  waypoint: { x: number; y: number } | null;
}

export const gameEvents = new Phaser.Events.EventEmitter();
