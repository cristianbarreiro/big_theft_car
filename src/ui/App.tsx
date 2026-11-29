import { useEffect, useRef, useState } from 'react';
import { createGame } from '../game/createGame';
import { gameEvents, type GameSnapshot } from '../game/events';
import { miniMapToWorld, worldToMiniMap, WORLD } from '../domain/world';

const initialSnapshot: GameSnapshot = {
  x: 445, y: 420, heading: 0, inVehicle: true, vehicleName: 'Thief Car',
  speed: 0, nearbyVehicle: null, waypoint: null,
};

export default function App() {
  const gameHost = useRef<HTMLDivElement>(null);
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [mapOpen, setMapOpen] = useState(false);
  const [message, setMessage] = useState('NEW ROTTERDAM — Find your next ride');
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!gameHost.current) return;
    const game = createGame(gameHost.current);
    const onSnapshot = (next: GameSnapshot) => setSnapshot(next);
    const onMap = (visible: boolean) => setMapOpen(visible);
    const onPause = () => setPaused((value) => !value);
    gameEvents.on('snapshot', onSnapshot);
    gameEvents.on('map-visibility', onMap);
    gameEvents.on('pause-request', onPause);
    return () => {
      gameEvents.off('snapshot', onSnapshot);
      gameEvents.off('map-visibility', onMap);
      gameEvents.off('pause-request', onPause);
      game.destroy(true);
    };
  }, []);

  const mapWidth = 300;
  const mapHeight = 225;
  const marker = worldToMiniMap(snapshot, mapWidth, mapHeight);
  const waypoint = snapshot.waypoint ? worldToMiniMap(snapshot.waypoint, mapWidth, mapHeight) : null;

  const setWaypoint = (event: React.MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const point = miniMapToWorld({
      x: ((event.clientX - rect.left) / rect.width) * mapWidth,
      y: ((event.clientY - rect.top) / rect.height) * mapHeight,
    }, mapWidth, mapHeight);
    gameEvents.emit('set-waypoint', point);
  };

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
        <svg className="minimap" viewBox={`0 0 ${mapWidth} ${mapHeight}`} role="img" aria-label="Minimapa de New Rotterdam" onClick={setWaypoint}>
          <rect width={mapWidth} height={mapHeight} fill="#253c35" />
          {Array.from({ length: 6 }, (_, i) => <rect key={`v${i}`} x={(170 + i * 530 - 112) / WORLD.width * mapWidth} y="0" width={224 / WORLD.width * mapWidth} height={mapHeight} fill="#586166" />)}
          {Array.from({ length: 5 }, (_, i) => <rect key={`h${i}`} x="0" y={(170 + i * 560 - 112) / WORLD.height * mapHeight} width={mapWidth} height={224 / WORLD.height * mapHeight} fill="#586166" />)}
          {Array.from({ length: 24 }, (_, i) => <rect key={i} x={(70 + (i % 6) * 510) / WORLD.width * mapWidth} y={(70 + Math.floor(i / 6) * 560) / WORLD.height * mapHeight} width={270 / WORLD.width * mapWidth} height={290 / WORLD.height * mapHeight} rx="1" fill="#78817a" />)}
          {waypoint && <circle cx={waypoint.x} cy={waypoint.y} r="5" fill="none" stroke="#65e0c4" strokeWidth="1.5" />}
          <g transform={`translate(${marker.x} ${marker.y}) rotate(${snapshot.heading * 180 / Math.PI})`}>
            <path d="M 7 0 L -5 -4 L -3 0 L -5 4 Z" fill="#ffe09b" stroke="#18211f" strokeWidth="1" />
          </g>
        </svg>
        <div className="map-footer"><span>3200 × 2400</span><span>CLICK TO SET WAYPOINT</span></div>
      </section>

      <footer className="bottom-hud">
        <div className="objective"><small>FREE ROAM</small><strong>{snapshot.nearbyVehicle ? `VEHICLE NEARBY: ${snapshot.nearbyVehicle}` : 'Explore the city and find your next ride'}</strong></div>
        <div className="controls"><kbd>WASD</kbd> DRIVE / WALK <kbd>E</kbd> ENTER / EXIT <kbd>M</kbd> MAP</div>
      </footer>

      {mapOpen && <div className="map-overlay">
        <div className="map-modal">
          <div className="map-modal-head"><div><small>TACTICAL NAVIGATION</small><h1>NEW ROTTERDAM</h1></div><button onClick={() => gameEvents.emit('toggle-map')}>CLOSE ✕</button></div>
          <svg className="large-map" viewBox={`0 0 ${mapWidth} ${mapHeight}`} onClick={setWaypoint} role="img" aria-label="Mapa completo, haz clic para colocar un destino">
            <rect width={mapWidth} height={mapHeight} fill="#253c35" />
            {Array.from({ length: 6 }, (_, i) => <rect key={`lv${i}`} x={(170 + i * 530 - 112) / WORLD.width * mapWidth} y="0" width={224 / WORLD.width * mapWidth} height={mapHeight} fill="#586166" />)}
            {Array.from({ length: 5 }, (_, i) => <rect key={`lh${i}`} x="0" y={(170 + i * 560 - 112) / WORLD.height * mapHeight} width={mapWidth} height={224 / WORLD.height * mapHeight} fill="#586166" />)}
            {Array.from({ length: 24 }, (_, i) => <rect key={i} x={(70 + (i % 6) * 510) / WORLD.width * mapWidth} y={(70 + Math.floor(i / 6) * 560) / WORLD.height * mapHeight} width={270 / WORLD.width * mapWidth} height={290 / WORLD.height * mapHeight} rx="1" fill="#78817a" />)}
            {waypoint && <circle cx={waypoint.x} cy={waypoint.y} r="5" fill="none" stroke="#65e0c4" strokeWidth="1.5" />}
            <g transform={`translate(${marker.x} ${marker.y}) rotate(${snapshot.heading * 180 / Math.PI})`}><path d="M 7 0 L -5 -4 L -3 0 L -5 4 Z" fill="#ffe09b" stroke="#18211f" strokeWidth="1" /></g>
          </svg>
          <p>Haz clic en el mapa para establecer un punto de navegación. Presiona M para volver al juego.</p>
        </div>
      </div>}

      {paused && <div className="pause-overlay"><div className="pause-card"><small>BIG THEFT CAR</small><h1>PAUSED</h1><p>La ciudad espera.</p><button onClick={() => setPaused(false)}>RESUME GAME</button></div></div>}
    </main>
  );
}
