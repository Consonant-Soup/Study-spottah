import type { GeoStop } from './geo';

/**
 * Stop order based on the UH Mānoa Student Housing / Hawaiian Studies shuttle route.
 * These coordinates are placed near the actual pickup areas and campus road frontage
 * so the markers line up better on the interactive map.
 */
export const RAINBOW_SHUTTLE_STOPS: GeoStop[] = [
  { id: 'sh-hawaiian', name: 'Kamakakūokalani / Hawaiian Studies', lat: 21.29548, lon: -157.81198, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Route start · Dole Street' },
  { id: 'sh-dole', name: 'Dole Street / Gateway House', lat: 21.29595, lon: -157.81442, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Student housing / lower campus' },
  { id: 'sh-noelani', name: 'Hale Noelani', lat: 21.29729, lon: -157.81518, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Student housing' },
  { id: 'sh-wainani', name: 'Hale Wainani', lat: 21.29772, lon: -157.81593, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Student housing' },
  { id: 'sh-frear', name: 'Frear Hall', lat: 21.29842, lon: -157.81649, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Student housing' },
  { id: 'sh-kennedy', name: 'Kennedy Theatre', lat: 21.29914, lon: -157.81573, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Arts / theatre' },
  { id: 'sh-burns', name: 'Burns Hall', lat: 21.2991, lon: -157.81495, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'East-West Center' },
  { id: 'sh-jefferson', name: 'Jefferson Hall', lat: 21.29946, lon: -157.81435, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'East-West Road' },
  { id: 'sh-stjohn', name: 'St. John', lat: 21.30008, lon: -157.81425, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Upper campus' },
  { id: 'sh-varney', name: 'Varney Circle', lat: 21.30087, lon: -157.81693, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Upper campus loop' },
  { id: 'sh-paradise', name: 'Paradise Palms', lat: 21.30074, lon: -157.81559, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Food court / McCarthy Mall' },
];

export const RAINBOW_SOURCE = 'https://manoa.hawaii.edu/commuter/rainbow-shuttle/student-housing-hawaiian-studies-rainbow-shuttle-route/';
