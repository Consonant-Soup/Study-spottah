import type { GeoStop } from './geo';

/**
 * The order and names come from UH Mānoa Commuter Services' Student Housing /
 * Hawaiian Studies route. The coordinates approximate the nearby building
 * rather than the actual roadside boarding sign; students must check signage.
 * No shuttle arrivals, ETAs, or vehicle locations are inferred.
 */
export const RAINBOW_SHUTTLE_STOPS: GeoStop[] = [
  { id: 'sh-hawaiian', name: 'Kamakakūokalani / Hawaiian Studies', lat: 21.29517, lon: -157.81219, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Route start · Dole Street' },
  { id: 'sh-frear', name: 'Frear Hall', lat: 21.29861, lon: -157.81667, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Student housing' },
  { id: 'sh-noelani', name: 'Hale Noelani', lat: 21.2975, lon: -157.8156, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Student housing' },
  { id: 'sh-wainani', name: 'Hale Wainani', lat: 21.2978, lon: -157.8161, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Student housing' },
  { id: 'sh-burns', name: 'Burns Hall', lat: 21.2990, lon: -157.8148, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'East-West Center' },
  { id: 'sh-jefferson', name: 'Jefferson Hall', lat: 21.29934, lon: -157.81419, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'East-West Road' },
  { id: 'sh-stjohn', name: 'St. John', lat: 21.3000, lon: -157.8144, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Upper campus' },
  { id: 'sh-varney', name: 'Varney Circle', lat: 21.3010, lon: -157.8170, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Upper campus loop' },
  { id: 'sh-paradise', name: 'Paradise Palms', lat: 21.3009, lon: -157.81564, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Food court / McCarthy Mall' },
  { id: 'sh-kennedy', name: 'Kennedy Theatre', lat: 21.2994, lon: -157.8158, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Arts / theatre' },
  { id: 'sh-dole', name: 'Dole Street / Gateway House', lat: 21.2960, lon: -157.8145, service: 'rainbow', accuracy: 'approximate-landmark', subtitle: 'Student housing / lower campus' },
];

export const RAINBOW_SOURCE = 'https://manoa.hawaii.edu/commuter/rainbow-shuttle/student-housing-hawaiian-studies-rainbow-shuttle-route/';
