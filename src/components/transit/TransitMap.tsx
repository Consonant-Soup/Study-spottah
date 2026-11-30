'use client';

import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import type { GeoStop, BusArrival } from '@/lib/transit/geo';
import { RAINBOW_SHUTTLE_STOPS } from '@/lib/transit/shuttle';
import { makeStopSign, makeVehicleIcon } from './StopSign';
import styles from './Transit.module.css';
import 'leaflet/dist/leaflet.css';

type Props = {
  stops: GeoStop[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  showShuttle: boolean;
  vehicleArrivals: BusArrival[];
};

/** Smoothly moves the map to the selected stop without replacing Leaflet state. */
function FocusStop({ stop }: { stop?: GeoStop }) {
  const map = useMap();
  useEffect(() => {
    if (!stop || !Number.isFinite(stop.lat) || !Number.isFinite(stop.lon)) return;
    map.flyTo([stop.lat, stop.lon], Math.max(map.getZoom(), 16), { duration: 0.55 });
  }, [map, stop]);
  return null;
}

export default function TransitMap({ stops, selectedId, onSelect, showShuttle, vehicleArrivals }: Props) {
  const selected = stops.find((stop) => stop.id === selectedId);
  const icons = useMemo(() => ({
    bus: makeStopSign('thebus'),
    shuttle: makeStopSign('rainbow'),
    busActive: makeStopSign('thebus', true),
    shuttleActive: makeStopSign('rainbow', true),
    vehicle: makeVehicleIcon(),
  }), []);
  const shuttleLine = RAINBOW_SHUTTLE_STOPS.map((stop) => [stop.lat, stop.lon] as [number, number]);
  const vehicles = vehicleArrivals.filter((entry) => entry.vehiclePosition);

  return <MapContainer
    center={[21.2991, -157.8170]}
    zoom={16}
    minZoom={13}
    scrollWheelZoom
    className={styles.leafletMap}
    aria-label="Interactive UH Mānoa transit stop map"
  >
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      maxZoom={19}
    />
    <FocusStop stop={selected} />
    {showShuttle && <Polyline positions={shuttleLine} pathOptions={{ color: '#7d9946', dashArray: '7 9', weight: 3, opacity: 0.6 }} />}
    {stops.map((stop) => <Marker
      key={stop.id}
      position={[stop.lat, stop.lon]}
      icon={stop.service === 'thebus' ? (selectedId === stop.id ? icons.busActive : icons.bus) : (selectedId === stop.id ? icons.shuttleActive : icons.shuttle)}
      eventHandlers={{ click: () => onSelect(stop.id) }}
    >
      <Popup>
        <div className={styles.mapPopup}>
          <strong>{stop.name}</strong>
          <span>{stop.service === 'thebus' ? `TheBus · HEA stop #${stop.stopId}` : 'Rainbow Shuttle · campus stop'}</span>
          <small>{stop.accuracy === 'official-stop' ? 'Coordinates: Honolulu OTS GIS' : 'Approximate building location; check posted shuttle sign'}</small>
          {stop.routes?.length ? <small>Published routes: {stop.routes.join(', ')}</small> : null}
          <button type="button" className={styles.mapPopupButton} onClick={() => onSelect(stop.id)}>Show stop details</button>
        </div>
      </Popup>
    </Marker>)}
    {vehicles.map((arrival) => arrival.vehiclePosition && <Marker
      key={`vehicle-${arrival.id}`}
      position={[arrival.vehiclePosition.lat, arrival.vehiclePosition.lon]}
      icon={icons.vehicle}
    >
      <Popup>Route {arrival.route} · {arrival.headsign}<div>Last position supplied by TheBus HEA; may be delayed.</div></Popup>
    </Marker>)}
  </MapContainer>;
}
