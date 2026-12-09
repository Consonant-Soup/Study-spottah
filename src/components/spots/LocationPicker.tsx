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

// Sharp pastel pin that matches the markers used elsewhere on the site.
function createPinIcon(): L.DivIcon {
  return L.divIcon({
    className: styles.pinIcon,
    iconSize: [27, 27],
    iconAnchor: [13, 13],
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
