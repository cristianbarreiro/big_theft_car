import Phaser from 'phaser';
import { circleIntersectsRect, WORLD, type Point } from '../domain/world';
import { getVehicleDefinition, type VehicleId } from '../domain/vehicles';
import { gameEvents, type GameSnapshot } from './events';
import { BUILDINGS, ROADS, VEHICLE_SPAWNS } from './worldLayout';

interface VehicleState {
  instanceId: string;
  type: VehicleId;
  x: number;
  y: number;
  angle: number;
  speed: number;
  occupied: boolean;
}

export class GameScene extends Phaser.Scene {
  private graphics!: Phaser.GameObjects.Graphics;
  private cameraTarget!: Phaser.GameObjects.Arc;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private vehicles: VehicleState[] = [];
  private activeVehicle: VehicleState | null = null;
  private player: Point = { x: 445, y: 420 };
  private playerAngle = 0;
  private waypoint: Point | null = null;
  private mapVisible = false;
  private paused = false;
  private lastPublish = 0;

  constructor() {
    super('GameScene');
  }

  create(): void {
    this.graphics = this.add.graphics();
    this.cameraTarget = this.add.circle(this.player.x, this.player.y, 2, 0xffffff, 0);
    this.cameras.main.setBounds(0, 0, WORLD.width, WORLD.height);
    this.cameras.main.setZoom(Math.min(1, window.innerWidth / 1100));
    this.cameras.main.startFollow(this.cameraTarget, true, 0.09, 0.09);
    this.input.keyboard?.addCapture(['W', 'A', 'S', 'D', 'UP', 'DOWN', 'LEFT', 'RIGHT', 'SPACE', 'TAB']);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,M,TAB,ESC') as Record<string, Phaser.Input.Keyboard.Key>;
    this.vehicles = VEHICLE_SPAWNS.map((spawn) => ({
      instanceId: spawn.id,
      type: spawn.id,
      x: spawn.x,
      y: spawn.y,
      angle: spawn.angle,
      speed: 0,
      occupied: false,
    }));
    this.activeVehicle = this.vehicles[0];
    this.activeVehicle.occupied = true;
    gameEvents.on('set-waypoint', this.setWaypoint, this);
    gameEvents.on('toggle-map', this.toggleMap, this);
    gameEvents.on('pause-request', this.togglePause, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      gameEvents.off('set-waypoint', this.setWaypoint, this);
      gameEvents.off('toggle-map', this.toggleMap, this);
      gameEvents.off('pause-request', this.togglePause, this);
    });
    this.publishSnapshot(0, true);
  }

  private setWaypoint(point: Point): void {
    this.waypoint = { x: Phaser.Math.Clamp(point.x, 0, WORLD.width), y: Phaser.Math.Clamp(point.y, 0, WORLD.height) };
    this.publishSnapshot(this.time.now, true);
  }

  private toggleMap(): void {
    this.mapVisible = !this.mapVisible;
    gameEvents.emit('map-visibility', this.mapVisible);
  }

  private togglePause(): void {
    this.paused = !this.paused;
    gameEvents.emit('pause-state', this.paused);
  }

  update(time: number, delta: number): void {
    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) {
      this.togglePause();
      if (this.paused) return;
    }
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    if (Phaser.Input.Keyboard.JustDown(this.keys.M) || Phaser.Input.Keyboard.JustDown(this.keys.TAB)) this.toggleMap();
    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) this.interact();
    if (this.mapVisible) {
      this.drawWorld();
      return;
    }

    if (this.activeVehicle) this.updateVehicle(dt);
    else this.updateOnFoot(dt);

    this.cameraTarget.setPosition(this.activeVehicle?.x ?? this.player.x, this.activeVehicle?.y ?? this.player.y);
    this.drawWorld();
    if (time - this.lastPublish > 100) this.publishSnapshot(time);
  }

  private isDown(...names: string[]): boolean {
    return names.some((name) => this.keys[name]?.isDown);
  }

  private updateVehicle(dt: number): void {
    const vehicle = this.activeVehicle!;
    const definition = getVehicleDefinition(vehicle.type);
    const forward = this.isDown('W', 'UP');
    const reverse = this.isDown('S', 'DOWN');
    const left = this.isDown('A', 'LEFT');
    const right = this.isDown('D', 'RIGHT');

    if (forward) vehicle.speed += definition.acceleration * dt;
    else if (reverse) vehicle.speed -= definition.acceleration * 1.25 * dt;
    else vehicle.speed *= Math.pow(0.12, dt);
    vehicle.speed = Phaser.Math.Clamp(vehicle.speed, -definition.maxSpeed * 0.38, definition.maxSpeed);

    const steering = Number(right) - Number(left);
    const speedFactor = Math.min(1, Math.abs(vehicle.speed) / 85);
    vehicle.angle += steering * definition.handling * speedFactor * dt * (vehicle.speed >= 0 ? 1 : -1);

    const next = {
      x: vehicle.x + Math.cos(vehicle.angle) * vehicle.speed * dt,
      y: vehicle.y + Math.sin(vehicle.angle) * vehicle.speed * dt,
    };
    if (!this.collides(next, 18)) {
      vehicle.x = Phaser.Math.Clamp(next.x, 20, WORLD.width - 20);
      vehicle.y = Phaser.Math.Clamp(next.y, 20, WORLD.height - 20);
    } else {
      vehicle.speed *= -0.18;
    }
  }

  private updateOnFoot(dt: number): void {
    const dx = Number(this.isDown('D', 'RIGHT')) - Number(this.isDown('A', 'LEFT'));
    const dy = Number(this.isDown('S', 'DOWN')) - Number(this.isDown('W', 'UP'));
    if (!dx && !dy) return;
    const length = Math.hypot(dx, dy);
    const next = { x: this.player.x + (dx / length) * 185 * dt, y: this.player.y + (dy / length) * 185 * dt };
    if (!this.collides(next, 10)) {
      this.player = { x: Phaser.Math.Clamp(next.x, 12, WORLD.width - 12), y: Phaser.Math.Clamp(next.y, 12, WORLD.height - 12) };
      this.playerAngle = Math.atan2(dy, dx);
    }
  }

  private collides(point: Point, radius: number): boolean {
    return BUILDINGS.some((building) => circleIntersectsRect(point, radius, building));
  }

  private interact(): void {
    if (this.activeVehicle) {
      if (Math.abs(this.activeVehicle.speed) > 42) {
        gameEvents.emit('toast', 'Stop the car before exiting');
        return;
      }
      const car = this.activeVehicle;
      const sideAngle = car.angle + Math.PI / 2;
      const candidates = [
        { x: car.x + Math.cos(sideAngle) * 34, y: car.y + Math.sin(sideAngle) * 34 },
        { x: car.x - Math.cos(sideAngle) * 34, y: car.y - Math.sin(sideAngle) * 34 },
      ];
      const exit = candidates.find((candidate) => !this.collides(candidate, 12) && candidate.x > 12 && candidate.y > 12 && candidate.x < WORLD.width - 12 && candidate.y < WORLD.height - 12);
      if (!exit) {
        gameEvents.emit('toast', 'No safe place to exit here');
        return;
      }
      car.occupied = false;
      this.player = exit;
      this.playerAngle = car.angle;
      this.activeVehicle = null;
      gameEvents.emit('toast', 'On foot — approach a vehicle and press E');
      this.publishSnapshot(this.time.now, true);
      return;
    }

    const nearest = this.vehicles
      .filter((vehicle) => !vehicle.occupied)
      .map((vehicle) => ({ vehicle, distance: Phaser.Math.Distance.Between(this.player.x, this.player.y, vehicle.x, vehicle.y) }))
      .filter((entry) => entry.distance <= 86)
      .sort((a, b) => a.distance - b.distance)[0];

    if (!nearest) {
      gameEvents.emit('toast', 'No vehicle nearby');
      return;
    }
    nearest.vehicle.occupied = true;
    nearest.vehicle.speed = 0;
    this.activeVehicle = nearest.vehicle;
    gameEvents.emit('toast', `Stole ${getVehicleDefinition(nearest.vehicle.type).name}`);
    this.publishSnapshot(this.time.now, true);
  }

  private drawWorld(): void {
    const g = this.graphics;
    g.clear();
    g.fillStyle(0x263a35);
    g.fillRect(0, 0, WORLD.width, WORLD.height);

    g.fillStyle(0x30383b);
    ROADS.vertical.forEach((x) => g.fillRect(x - 112, 0, 224, WORLD.height));
    ROADS.horizontal.forEach((y) => g.fillRect(0, y - 112, WORLD.width, 224));

    g.lineStyle(2, 0xb8b28e, 0.42);
    ROADS.vertical.forEach((x) => {
      for (let y = 0; y < WORLD.height; y += 62) g.lineBetween(x, y, x, y + 28);
    });
    ROADS.horizontal.forEach((y) => {
      for (let x = 0; x < WORLD.width; x += 62) g.lineBetween(x, y, x + 28, y);
    });

    BUILDINGS.forEach((building, index) => {
      g.fillStyle(0x18252a, 0.55);
      g.fillRoundedRect(building.x + 9, building.y + 12, building.width, building.height, 8);
      g.fillStyle(index % 3 === 0 ? 0x68746e : index % 3 === 1 ? 0x596a70 : 0x77766a);
      g.fillRoundedRect(building.x, building.y, building.width, building.height, 7);
      g.fillStyle(0x9ca99b, 0.24);
      g.fillRect(building.x + 12, building.y + 12, building.width - 24, 8);
      g.lineStyle(2, 0x111a1d, 0.8);
      g.strokeRoundedRect(building.x, building.y, building.width, building.height, 7);
      g.fillStyle(0xd2c9a0, 0.24);
      for (let wx = building.x + 24; wx < building.x + building.width - 12; wx += 48) {
        g.fillRect(wx, building.y + 35, 19, 13);
        g.fillRect(wx, building.y + building.height - 50, 19, 13);
      }
    });

    g.fillStyle(0x315b43);
    g.fillRoundedRect(2580, 2110, 500, 205, 22);
    for (let i = 0; i < 18; i += 1) {
      const x = 2610 + (i % 6) * 75;
      const y = 2140 + Math.floor(i / 6) * 55;
      g.fillStyle(0x244c36);
      g.fillCircle(x, y, 18);
      g.fillStyle(0x6e9560);
      g.fillCircle(x - 4, y - 5, 12);
    }
    g.fillStyle(0x234b5a);
    g.fillRect(0, 2340, WORLD.width, 60);
    g.fillStyle(0x387486);
    g.fillRect(0, 2340, WORLD.width, 8);

    if (this.waypoint) {
      g.lineStyle(3, 0x63d6c4, 0.9);
      g.strokeCircle(this.waypoint.x, this.waypoint.y, 25);
      g.lineBetween(this.waypoint.x - 12, this.waypoint.y, this.waypoint.x + 12, this.waypoint.y);
      g.lineBetween(this.waypoint.x, this.waypoint.y - 12, this.waypoint.x, this.waypoint.y + 12);
    }

    this.vehicles.forEach((vehicle) => this.drawVehicle(vehicle));
    if (!this.activeVehicle) {
      g.fillStyle(0xf2d28a);
      g.fillCircle(this.player.x, this.player.y, 10);
      g.lineStyle(3, 0x172127);
      g.strokeCircle(this.player.x, this.player.y, 10);
      g.lineStyle(3, 0xf2d28a);
      g.lineBetween(this.player.x, this.player.y, this.player.x + Math.cos(this.playerAngle) * 18, this.player.y + Math.sin(this.playerAngle) * 18);
    }
  }

  private drawVehicle(vehicle: VehicleState): void {
    const g = this.graphics;
    const definition = getVehicleDefinition(vehicle.type);
    g.save();
    g.translateCanvas(vehicle.x, vehicle.y);
    g.rotateCanvas(vehicle.angle);
    g.fillStyle(0x101719, 0.6);
    g.fillRoundedRect(-27, -12, 58, 29, 7);
    g.fillStyle(definition.color);
    g.fillRoundedRect(-29, -14, 58, 28, 7);
    g.fillStyle(0x1c3039);
    g.fillRoundedRect(-9, -11, 23, 22, 4);
    g.fillStyle(0x9fc2c7, 0.8);
    g.fillRect(-6, -9, 17, 18);
    g.fillStyle(0xdde4dc);
    g.fillRect(22, -9, 5, 6);
    g.fillRect(22, 3, 5, 6);
    g.fillStyle(0x8c3030);
    g.fillRect(-28, -9, 4, 6);
    g.fillRect(-28, 3, 4, 6);
    if (vehicle.type === 'police-cruiser') {
      g.fillStyle(0x315ed0);
      g.fillRect(-3, -13, 8, 5);
      g.fillStyle(0xd34b43);
      g.fillRect(5, -13, 8, 5);
    }
    if (vehicle.type === 'taxi') {
      g.fillStyle(0x242424);
      g.fillRect(-3, -2, 7, 4);
    }
    g.restore();
    if (vehicle.occupied) {
      g.lineStyle(2, 0xf2d28a, 0.9);
      g.strokeCircle(vehicle.x, vehicle.y, 36);
    }
  }

  private publishSnapshot(time: number, force = false): void {
    if (!force) this.lastPublish = time;
    const focus = this.activeVehicle;
    let nearestName: string | null = null;
    if (!focus) {
      const nearest = this.vehicles
        .filter((vehicle) => !vehicle.occupied)
        .map((vehicle) => ({ vehicle, distance: Phaser.Math.Distance.Between(this.player.x, this.player.y, vehicle.x, vehicle.y) }))
        .sort((a, b) => a.distance - b.distance)[0];
      if (nearest && nearest.distance <= 86) nearestName = getVehicleDefinition(nearest.vehicle.type).name;
    }
    const snapshot: GameSnapshot = {
      x: focus?.x ?? this.player.x,
      y: focus?.y ?? this.player.y,
      heading: focus?.angle ?? this.playerAngle,
      inVehicle: Boolean(focus),
      vehicleName: focus ? getVehicleDefinition(focus.type).name : 'On foot',
      speed: focus?.speed ?? 0,
      nearbyVehicle: nearestName,
      waypoint: this.waypoint,
    };
    gameEvents.emit('snapshot', snapshot);
  }
}
