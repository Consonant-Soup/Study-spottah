import type { GeoStop } from './geo';

/**
 * Stop order based on the UH Mānoa Student Housing / Hawaiian Studies shuttle route.
 *
 * UH does not publish exact coordinates for Rainbow Shuttle stops, so these are
 * still APPROXIMATE. How they were placed (Dec 2026):
 *   1. Find the stop's landmark building in OpenStreetMap (© OpenStreetMap contributors).
 *   2. Put the marker on the nearest road to that building, about 3 m from the
 *      road's centre line, so it sits on the street instead of on a roof.
 * Exceptions: Varney Circle uses OpenStreetMap's mapped "Rainbow Shuttle Stop"
 * point, and Hawaiian Studies was already on Dole Street, so it was left alone.
 * Verify against the official route map (RAINBOW_SOURCE) before treating any
 * position as exact.
 */
export const RAINBOW_SHUTTLE_STOPS: GeoStop[] = [
  { id: 'sh-hawaiian', name: 'Kamakakūokalani / Hawaiian Studies', lat: 21.29548, lon: -157.81198, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Route start · Dole Street' },
  { id: 'sh-dole', name: 'Dole Street / Gateway House', lat: 21.29617, lon: -157.81477, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Student housing · Dole Street' },
  { id: 'sh-noelani', name: 'Hale Noelani', lat: 21.29379, lon: -157.81308, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Student housing · entrance road' },
  { id: 'sh-wainani', name: 'Hale Wainani', lat: 21.29287, lon: -157.81459, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Student housing · entrance road' },
  { id: 'sh-frear', name: 'Frear Hall', lat: 21.2961, lon: -157.81435, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Student housing · Dole Street' },
  { id: 'sh-kennedy', name: 'Kennedy Theatre', lat: 21.29948, lon: -157.81462, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Arts / theatre · East-West Road' },
  { id: 'sh-burns', name: 'Burns Hall', lat: 21.29732, lon: -157.81499, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'East-West Center · East-West Road' },
  { id: 'sh-jefferson', name: 'Jefferson Hall', lat: 21.29905, lon: -157.81445, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'East-West Road' },
  { id: 'sh-stjohn', name: 'St. John', lat: 21.3015, lon: -157.81491, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Upper campus · Maile Way' },
  { id: 'sh-varney', name: 'Varney Circle', lat: 21.3002, lon: -157.81842, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Upper campus loop · Campus Road' },
  { id: 'sh-paradise', name: 'Paradise Palms', lat: 21.30133, lon: -157.8158, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Food court · Maile Way' },
];

export const RAINBOW_SOURCE = 'https://manoa.hawaii.edu/commuter/rainbow-shuttle/student-housing-hawaiian-studies-rainbow-shuttle-route/';
