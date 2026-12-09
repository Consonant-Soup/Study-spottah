'use client';

import Link from 'next/link';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Spot } from '@prisma/client';
import { getNoiseNumber, getSpotTags, toSlug } from './spotHelpers';
import styles from './StudySpotsMap.module.css';

type StudySpotsMapProps = {
  spots: Spot[];
  center?: [number, number];
  zoom?: number;
};

const UH_MANOA_CENTER: [number, number] = [21.2969, -157.8171];
const DEFAULT_ZOOM = 16;

function createSpotIcon(): L.DivIcon {
  return L.divIcon({
    className: 'study-spot-marker',
    html: '<div class="study-spot-pin"></div>',
    iconSize: [18, 24],
    iconAnchor: [9, 24],
    popupAnchor: [0, -22],
  });
}

function SpotPopup({ spot }: { spot: Spot }) {
  const tags = getSpotTags(spot);
  const noise = getNoiseNumber(spot);

  return (
    <div className={styles.popup}>
      <h4 className={styles.popupTitle}>{spot.name}</h4>
      {spot.description && <p className={styles.popupDesc}>{spot.description}</p>}
      <div className={styles.popupTags}>
        {tags.map((tag) => (
          <span key={tag} className={styles.tag}>{tag}</span>
        ))}
      </div>
      <div className={styles.popupLive}>
        <span>Noise: {noise}/5</span>
      </div>
      <Link href={`/spots/${toSlug(spot.name)}`} className={styles.popupLink}>
        View details
      </Link>
    </div>
  );
}

export default function StudySpotsMap({
  spots,
  center = UH_MANOA_CENTER,
  zoom = DEFAULT_ZOOM,
}: StudySpotsMapProps) {
  const spotIcon = createSpotIcon();
  const mappableSpots = spots.filter((spot) => spot.lat != null && spot.lng != null && Number.isFinite(spot.lat) && Number.isFinite(spot.lng));

  return (
    <div className={styles.mapContainer}>
      <style jsx global>{`
        .study-spot-pin {
          width: 18px;
          height: 18px;
          background: #91a8eb;
          border: 2px solid #000;
          transform: rotate(45deg);
          box-shadow: 2px 2px 0 #000;
          position: relative;
        }
        .study-spot-pin::after {
          content: '';
          position: absolute;
          width: 6px;
          height: 6px;
          border-radius: 999px;
          background: #fff;
          top: 4px;
          left: 4px;
        }
      `}</style>
      <MapContainer
        center={center}
        zoom={zoom}
        className={styles.map}
        scrollWheelZoom
        attributionControl
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {mappableSpots.map((spot) => (
          <Marker key={spot.id} position={[spot.lat!, spot.lng!]} icon={spotIcon}>
            <Popup>
              <SpotPopup spot={spot} />
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
