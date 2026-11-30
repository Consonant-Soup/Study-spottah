'use server';

import { Coverage, NoiseLevel, Role, SpotStatus, YesNoUnknown } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const AMENITY_FIELDS = [
  'outlets', 'foodAllowed', 'microwave', 'groupstudy', 'ac', 'printer',
  'computers', 'whiteboard', 'projector', 'chalkboard', 'windows', 'tutors',
  'freePaper', 'largeFormatPrinter', 'nearBathroom', 'nearWaterFountain',
  'nearVendingMachine', 'nearFoodStore', 'nearBusStop', 'nearShuttle',
] as const;

type AmenityField = (typeof AMENITY_FIELDS)[number];
type ActionResult = { ok: boolean; error?: string };
type EditAction = 'savePending' | 'approve' | 'saveApproved';

async function isAdmin(): Promise<boolean> {
  const email = (await auth())?.user?.email;
  if (!email) return false;
  const user = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  return user?.role === Role.ADMIN;
}

function asSpotId(value: unknown): number | null {
  const id = typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN;
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function optionalText(data: FormData, key: string): string | null {
  const value = data.get(key);
  return typeof value === 'string' ? value.trim() || null : null;
}

function parseChanges(data: FormData, requireCoordinates: boolean) {
  const name = optionalText(data, 'name');
  if (!name || name.length > 160) return { error: 'The name must be between 1 and 160 characters.' } as const;

  const rawLat = optionalText(data, 'lat');
  const rawLng = optionalText(data, 'lng');
  if ((rawLat === null) !== (rawLng === null)) {
    return { error: 'Enter both latitude and longitude, or leave both blank while pending.' } as const;
  }
  if (requireCoordinates && rawLat === null) {
    return { error: 'Both coordinates are required for an approved spot.' } as const;
  }
  const lat = rawLat === null ? null : Number(rawLat);
  const lng = rawLng === null ? null : Number(rawLng);
  if ((lat !== null && (!Number.isFinite(lat) || lat < -90 || lat > 90)) ||
      (lng !== null && (!Number.isFinite(lng) || lng < -180 || lng > 180))) {
    return { error: 'Latitude must be between -90 and 90, longitude between -180 and 180.' } as const;
  }

  const coverage = data.get('coverage');
  if (typeof coverage !== 'string' || !Object.values(Coverage).includes(coverage as Coverage)) {
    return { error: 'Select a valid coverage option.' } as const;
  }
  const noiselvl = data.get('noiselvl');
  if (typeof noiselvl !== 'string' || !Object.values(NoiseLevel).includes(noiselvl as NoiseLevel)) {
    return { error: 'Select a valid noise level.' } as const;
  }

  const imageUrl = optionalText(data, 'imageUrl');
  if (imageUrl) {
    try {
      const url = new URL(imageUrl);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('Invalid protocol');
    } catch {
      return { error: 'Image URL must be a valid http or https URL.' } as const;
    }
  }

  const amenities = {} as Record<AmenityField, YesNoUnknown>;
  for (const key of AMENITY_FIELDS) {
    const value = data.get(key);
    if (typeof value !== 'string' || !Object.values(YesNoUnknown).includes(value as YesNoUnknown)) {
      return { error: `Select a valid value for ${key}.` } as const;
    }
    amenities[key] = value as YesNoUnknown;
  }

  return {
    changes: {
      name,
      description: optionalText(data, 'description'),
      location: optionalText(data, 'location'),
      lat,
      lng,
      coverage: coverage as Coverage,
      noiselvl: noiselvl as NoiseLevel,
      imageUrl,
      comments: optionalText(data, 'comments'),
      ...amenities,
    },
  } as const;
}

function refreshSpotPages() {
  revalidatePath('/dashboard');
  revalidatePath('/profile');
  revalidatePath('/');
  revalidatePath('/spots/study-spot-overview');
  revalidatePath('/spots/[slug]', 'page');
  revalidatePath('/schedule');
}

async function updateSpot(data: FormData, action: EditAction): Promise<ActionResult> {
  if (!(await isAdmin())) return { ok: false, error: 'Administrator login required.' };

  const id = asSpotId(data.get('spotId'));
  if (id === null) return { ok: false, error: 'Invalid spot ID.' };

  const parsed = parseChanges(data, action !== 'savePending');
  if ('error' in parsed) return { ok: false, error: parsed.error };

  const currentStatus = action === 'saveApproved' ? SpotStatus.APPROVED : SpotStatus.PENDING;
  const updated = await prisma.spot.updateMany({
    where: { id, status: currentStatus },
    data: {
      ...parsed.changes,
      ...(action === 'approve' ? { status: SpotStatus.APPROVED } : {}),
    },
  });
  if (updated.count !== 1) return { ok: false, error: 'The spot was changed or removed. Refresh this page.' };

  refreshSpotPages();
  return { ok: true };
}

export async function savePendingSpot(data: FormData): Promise<ActionResult> {
  return updateSpot(data, 'savePending');
}

export async function approvePendingSpot(data: FormData): Promise<ActionResult> {
  return updateSpot(data, 'approve');
}

export async function editApprovedSpot(data: FormData): Promise<ActionResult> {
  return updateSpot(data, 'saveApproved');
}

export async function rejectPendingSpot(value: number): Promise<ActionResult> {
  if (!(await isAdmin())) return { ok: false, error: 'Administrator login required.' };
  const id = asSpotId(value);
  if (id === null) return { ok: false, error: 'Invalid spot ID.' };
  const result = await prisma.spot.updateMany({
    where: { id, status: SpotStatus.PENDING },
    data: { status: SpotStatus.REJECTED },
  });
  if (result.count !== 1) return { ok: false, error: 'The spot is no longer pending.' };
  refreshSpotPages();
  return { ok: true };
}

export async function deleteApprovedSpot(value: number): Promise<ActionResult> {
  if (!(await isAdmin())) return { ok: false, error: 'Administrator login required.' };
  const id = asSpotId(value);
  if (id === null) return { ok: false, error: 'Invalid spot ID.' };

  const linkedSessions = await prisma.meeting.count({ where: { spotId: id } });
  if (linkedSessions > 0) {
    return { ok: false, error: 'This spot is linked to study sessions. Resolve them before deleting it.' };
  }

  try {
    const result = await prisma.spot.deleteMany({ where: { id, status: SpotStatus.APPROVED } });
    if (result.count !== 1) return { ok: false, error: 'The spot is no longer approved.' };
  } catch {
    return { ok: false, error: 'Could not delete this spot. Check for linked records.' };
  }
  refreshSpotPages();
  return { ok: true };
}
