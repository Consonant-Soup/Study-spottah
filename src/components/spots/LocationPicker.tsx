'use client';

import { useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import styles from './LocationPicker.module.css';

// Default view: centered on the UH Manoa campus so admins/users start in the
// right place and only have to nudge the pin to the exact study spot.
const UH_MANOA_CENTER: [number, number] = [21.2969, -157.8171];
const DEFAULT_ZOOM = 16;

export type LatLng = { lat: number; lng: number };

type LocationPickerProps = {
  /** Currently selected coordinate, or null when nothing has been picked yet. */
  value: LatLng | null;
  /** Called with the new coordinate whenever the user clicks or drags the pin. */
  onChange: (value: LatLng) => void;
  zoom?: number;
};

// Small purple teardrop pin, anchored at its tip so it points at the exact spot.
function createPinIcon(): L.DivIcon {
  return L.divIcon({
    className: styles.pinIcon,
    iconSize: [22, 30],
    iconAnchor: [11, 30],
    html: `
      <svg width="22" height="30" viewBox="0 0 22 30" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M11 1 C5.2 1 1 5.2 1 11 C1 18.5 11 29 11 29 C11 29 21 18.5 21 11 C21 5.2 16.8 1 11 1 Z"
          fill="#91a8eb" stroke="#000" stroke-width="2" stroke-linejoin="round" />
        <circle cx="11" cy="11" r="3.4" fill="#000" />
      </svg>`,
  });
}

// Invisible helper that listens for clicks on the map and reports the spot.
function ClickCapture({ onChange }: { onChange: (value: LatLng) => void }) {
  useMapEvents({
    click(event) {
      onChange({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });
  return null;
}

export default function LocationPicker({ value, onChange, zoom = DEFAULT_ZOOM }: LocationPickerProps) {
  const pinIcon = useMemo(() => createPinIcon(), []);
  const markerRef = useRef<L.Marker>(null);

  // Start the map on the existing pin if we have one, otherwise on campus.
  const initialCenter = value ? ([value.lat, value.lng] as [number, number]) : UH_MANOA_CENTER;

  return (
    <div className={styles.wrapper}>
      <div className={styles.mapBox}>
        <MapContainer center={initialCenter} zoom={zoom} className={styles.map} scrollWheelZoom>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickCapture onChange={onChange} />
          {value && (
            <Marker
              position={[value.lat, value.lng]}
              icon={pinIcon}
              draggable
              ref={markerRef}
              eventHandlers={{
                dragend() {
                  const marker = markerRef.current;
                  if (!marker) return;
                  const pos = marker.getLatLng();
                  onChange({ lat: pos.lat, lng: pos.lng });
                },
              }}
            />
          )}
        </MapContainer>
      </div>
      <p className={styles.coordReadout}>
        {value
          ? `Pinned at ${value.lat.toFixed(5)}, ${value.lng.toFixed(5)} — click again or drag the pin to adjust.`
          : 'Click the map to drop a pin on the exact study spot.'}
      </p>
    </div>
  );
}
