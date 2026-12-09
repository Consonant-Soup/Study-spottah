'use client';

import dynamic from 'next/dynamic';
import type { LatLng } from './LocationPicker';

// Leaflet touches `window`, so the picker must only load in the browser.
const LocationPickerInner = dynamic(() => import('./LocationPicker'), {
  ssr: false,
  loading: () => (
    <div style={{
      width: '100%',
      height: '18rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: '1.5px solid #000',
      boxShadow: '4px 4px 0 #000',
      background: '#f8f9f9',
      color: '#000',
      fontSize: '11px',
      fontWeight: 900,
      letterSpacing: '1px',
    }}
    >
      LOADING MAP...
    </div>
  ),
});

type LocationPickerWrapperProps = {
  value: LatLng | null;
  onChange: (value: LatLng) => void;
  zoom?: number;
};

export type { LatLng };

export default function LocationPickerWrapper(props: LocationPickerWrapperProps) {
  return <LocationPickerInner {...props} />;
}
