/**
 * Transit map models. TheBus coordinates come from Honolulu's public GIS.
 * Rainbow Shuttle positions are nearby campus landmarks, not surveyed sign locations.
 */
export type GeoStop = {
  id: string;
  stopId?: string;
  name: string;
  lat: number;
  lon: number;
  service: 'thebus' | 'rainbow';
  accuracy: 'official-stop' | 'approximate-landmark';
  subtitle?: string;
  routes?: string[];
};

export type BusArrival = {
  id: string;
  route: string;
  headsign: string;
  direction: string;
  minutes: number;
  stopTime: string;
  date: string;
  status: 'gps-estimate' | 'scheduled';
  vehicle?: string;
  vehiclePosition?: { lat: number; lon: number };
};

export type ArrivalResult = {
  mode: 'live' | 'not-configured' | 'error';
  stop: string;
  arrivals: BusArrival[];
  updatedAt?: string;
  message?: string;
};

export type StopResult = {
  source: 'Honolulu OTS GIS' | 'unavailable';
  stops: GeoStop[];
  updatedAt?: string;
  message?: string;
};
