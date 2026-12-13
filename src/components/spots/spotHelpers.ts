import type { Spot } from '@prisma/client';

export function toSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export const TAG_ORDER = [
  // Coverage
  'Indoor', 'Outdoor', 'Outdoor Covered',
  // Amenities
  'AC', 'Outlets', 'Food Allowed', 'Microwave',
  'Group Study', 'Printer', 'TAs',
  // Nearby (adjacency) — "Near " prefix keeps these distinct from on-site amenities
  'Near Bathroom', 'Near Water Fountain', 'Near Vending Machine',
  'Near Food Store', 'Near Bus Stop', 'Near Shuttle',
] as const;

export function getSpotTags(spot: Spot): string[] {
  const tags: string[] = [];

  if (spot.coverage === 'INDOOR') tags.push('Indoor');
  if (spot.coverage === 'OUTDOOR') tags.push('Outdoor');
  if (spot.coverage === 'OUTDOOR_COVERED') tags.push('Outdoor Covered');

  if (spot.ac === 'yes') tags.push('AC');
  if (spot.outlets === 'yes') tags.push('Outlets');
  if (spot.foodAllowed === 'yes') tags.push('Food Allowed');
  if (spot.microwave === 'yes') tags.push('Microwave');
  if (spot.groupstudy === 'yes') tags.push('Group Study');
  if (spot.printer === 'yes') tags.push('Printer');
  if (spot.tutors === 'yes') tags.push('TAs');

  // Nearby (adjacency)
  if (spot.nearBathroom === 'yes') tags.push('Near Bathroom');
  if (spot.nearWaterFountain === 'yes') tags.push('Near Water Fountain');
  if (spot.nearVendingMachine === 'yes') tags.push('Near Vending Machine');
  if (spot.nearFoodStore === 'yes') tags.push('Near Food Store');
  if (spot.nearBusStop === 'yes') tags.push('Near Bus Stop');
  if (spot.nearShuttle === 'yes') tags.push('Near Shuttle');

  return tags;
}

export function getNoiseNumber(spot: Spot): number {
  return parseInt(spot.noiselvl.replace('LEVEL_', ''), 10);
}

export function noiseLabel(level: number): string {
  if (level <= 2) return 'Quiet';
  if (level <= 3) return 'Moderate';
  if (level <= 4) return 'Lively';
  return 'Noisy';
}
