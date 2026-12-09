'use client';

import dynamic from 'next/dynamic';
import type { Spot } from '@prisma/client';
import type { SpotSelectAction } from './StudySpotsMap';

const StudySpotsMapInner = dynamic(() => import('./StudySpotsMap'), {
  ssr: false,
  loading: () => (
    <div style={{
      width: '100%',
      height: '24rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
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

type StudySpotsMapWrapperProps = {
  spots: Spot[];
  center?: [number, number];
  zoom?: number;
  spotAction?: SpotSelectAction;
  allowSuggest?: boolean;
};

export type { SpotSelectAction };

export default function StudySpotsMapWrapper(props: StudySpotsMapWrapperProps) {
  return <StudySpotsMapInner {...props} />;
}
