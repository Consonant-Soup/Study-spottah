'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import styles from './StudySpotsMap.module.css';

type LatLng = { lat: number; lng: number };

// Dashed outline pin, so a "draft" location is clearly different from approved spots.
function createDraftIcon(): L.DivIcon {
  return L.divIcon({
    className: 'study-spot-marker',
    html: '<div class="study-spot-pin study-spot-pin--draft"></div>',
    iconSize: [18, 24],
    iconAnchor: [9, 24],
    popupAnchor: [0, -22],
  });
}

/**
 * Lets a student click an empty part of the study-spot map to suggest a new spot.
 * It only pre-fills the Add Spot form with the clicked coordinates. The spot is
 * saved as PENDING and stays hidden until an admin approves it.
 */
export default function SuggestSpotPin() {
  const [point, setPoint] = useState<LatLng | null>(null);
  const markerRef = useRef<L.Marker>(null);
  const icon = useMemo(() => createDraftIcon(), []);

  useMapEvents({
    // Clicks on existing markers and popups do not reach the map, so this only
    // fires for empty map areas.
    click(event) {
      setPoint({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });

  // Open the popup right away so one click is enough to see the "Suggest" link.
  // React-Leaflet attaches the popup to the marker in its own effect, so wait one
  // tick before opening it.
  useEffect(() => {
    if (!point) return undefined;
    const timer = setTimeout(() => markerRef.current?.openPopup(), 0);
    return () => clearTimeout(timer);
  }, [point]);

  if (!point) return null;

  const href = `/spots/new?lat=${point.lat.toFixed(6)}&lng=${point.lng.toFixed(6)}`;

  return (
    <Marker position={[point.lat, point.lng]} icon={icon} ref={markerRef}>
      <Popup>
        <div className={styles.popup}>
          <h4 className={styles.popupTitle}>New study spot?</h4>
          <p className={styles.popupDesc}>
            Suggest a study spot at this location. An admin reviews every suggestion before it appears on the map.
          </p>
          <Link href={href} className={styles.popupAction}>
            Suggest a spot here
          </Link>
          <button type="button" className={styles.popupCancel} onClick={() => setPoint(null)}>
            Cancel
          </button>
        </div>
      </Popup>
    </Marker>
  );
}
