import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { createGame } from '../game/createGame';
import { gameEvents, type GameSnapshot } from '../game/events';
import { miniMapToWorld, worldToMiniMap, WORLD } from '../domain/world';
import { ROADS } from '../game/worldLayout';

const initialSnapshot: GameSnapshot = {
  x: 445, y: 420, heading: 0, inVehicle: true, vehicleName: 'Thief Car',
  speed: 0, nearbyVehicle: null, waypoint: null,
};

export default function App() {
  const gameHost = useRef<HTMLDivElement>(null);
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [mapOpen, setMapOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!gameHost.current) return;
    const game = createGame(gameHost.current);
    const onSnapshot = (next: GameSnapshot) => setSnapshot(next);
    const onMap = (visible: boolean) => setMapOpen(visible);
    const onPause = (value: boolean) => setPaused(value);
    const onToast = (value: string) => setToast(value);
    gameEvents.on('snapshot', onSnapshot);
    gameEvents.on('map-visibility', onMap);
    gameEvents.on('pause-state', onPause);
    gameEvents.on('toast', onToast);
    return () => {
      gameEvents.off('snapshot', onSnapshot);
      gameEvents.off('map-visibility', onMap);
      gameEvents.off('pause-state', onPause);
      gameEvents.off('toast', onToast);
      game.destroy(true);
    };
  }, []);

  const mapWidth = 300;
  const mapHeight = 225;
  const marker = worldToMiniMap(snapshot, mapWidth, mapHeight);
  const waypoint = snapshot.waypoint ? worldToMiniMap(snapshot.waypoint, mapWidth, mapHeight) : null;

  const setWaypoint = (event: MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const point = miniMapToWorld({
      x: ((event.clientX - rect.left) / rect.width) * mapWidth,
      y: ((event.clientY - rect.top) / rect.height) * mapHeight,
    }, mapWidth, mapHeight);
    gameEvents.emit('set-waypoint', point);
  };

  const renderMap = (className: string) => (
    <svg className={className} viewBox={`0 0 ${mapWidth} ${mapHeight}`} role="img" aria-label="Mapa de New Rotterdam" onClick={setWaypoint}>
      <rect width={mapWidth} height={mapHeight} fill="#253c35" />
      {ROADS.vertical.map((x) => <rect key={`v${x}`} x={(x - 112) / WORLD.width * mapWidth} y="0" width={224 / WORLD.width * mapWidth} height={mapHeight} fill="#586166" />)}
      {ROADS.horizontal.map((y) => <rect key={`h${y}`} x="0" y={(y - 112) / WORLD.height * mapHeight} width={mapWidth} height={224 / WORLD.height * mapHeight} fill="#586166" />)}
      {Array.from({ length: 24 }, (_, i) => <rect key={i} x={(70 + (i % 6) * 510) / WORLD.width * mapWidth} y={(70 + Math.floor(i / 6) * 560) / WORLD.height * mapHeight} width={270 / WORLD.width * mapWidth} height={290 / WORLD.height * mapHeight} rx="1" fill="#78817a" />)}
      {waypoint && <circle cx={waypoint.x} cy={waypoint.y} r="5" fill="none" stroke="#65e0c4" strokeWidth="1.5" />}
      <g transform={`translate(${marker.x} ${marker.y}) rotate(${snapshot.heading * 180 / Math.PI})`}>
        <path d="M 7 0 L -5 -4 L -3 0 L -5 4 Z" fill="#ffe09b" stroke="#18211f" strokeWidth="1" />
      </g>
    </svg>
  );

  return (
    <main className="game-shell">
      <div className="game-host" ref={gameHost} />
      <header className="topbar">
        <div className="brand"><span className="brand-mark">BTC</span><div><strong>BIG THEFT CAR</strong><small>NEW ROTTERDAM</small></div></div>
        <div className="status-pill"><i /> CITY ONLINE</div>
      </header>

      <section className="hud-left">
        <div className="hud-card"><small>VEHICLE</small><strong>{snapshot.vehicleName}</strong><span>{snapshot.inVehicle ? 'DRIVER SEAT' : 'ON FOOT'}</span></div>
        <div className="hud-card speed-card"><small>{snapshot.inVehicle ? 'SPEED' : 'STATUS'}</small><strong>{snapshot.inVehicle ? Math.round(Math.abs(snapshot.speed) * 0.32) + ' KM/H' : 'WALKING'}</strong><span>{snapshot.inVehicle ? 'ARCADE HANDLING' : 'PRESS E NEAR A CAR'}</span></div>
      </section>

      <section className="map-panel">
        <div className="panel-heading"><span>NEW ROTTERDAM</span><button onClick={() => gameEvents.emit('toggle-map')}>[ M ] EXPAND</button></div>
        {renderMap('minimap')}
        <div className="map-footer"><span>3200 × 2400</span><span>CLICK TO SET WAYPOINT</span></div>
      </section>

      <footer className="bottom-hud">
        <div className="objective"><small>FREE ROAM</small><strong>{snapshot.nearbyVehicle ? `VEHICLE NEARBY: ${snapshot.nearbyVehicle}` : 'Explore the city and find your next ride'}</strong></div>
        <div className="controls"><kbd>WASD</kbd> DRIVE / WALK <kbd>E</kbd> ENTER / EXIT <kbd>M</kbd> MAP</div>
      </footer>

      {toast && <div className="toast">{toast}</div>}

      {mapOpen && <div className="map-overlay">
        <div className="map-modal">
          <div className="map-modal-head"><div><small>TACTICAL NAVIGATION</small><h1>NEW ROTTERDAM</h1></div><button onClick={() => gameEvents.emit('toggle-map')}>CLOSE ✕</button></div>
          {renderMap('large-map')}
          <p>Haz clic en el mapa para establecer un punto de navegación. Presiona M para volver al juego.</p>
        </div>
      </div>}

      {paused && <div className="pause-overlay"><div className="pause-card"><small>BIG THEFT CAR</small><h1>PAUSED</h1><p>La ciudad espera.</p><button onClick={() => gameEvents.emit('pause-request')}>RESUME GAME</button></div></div>}
    </main>
  );
}
