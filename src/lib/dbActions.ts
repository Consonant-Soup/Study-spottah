'use server';

import { Condition, YesNoUnknown, NoiseLevel, Coverage, SpotStatus, Standing, Prisma, Role } from '@prisma/client';
import { Stuff } from '@prisma/client';
import { hash } from 'bcrypt';
import { redirect } from 'next/navigation';
import { prisma } from './prisma';
import { revalidatePath } from 'next/cache';
import { auth } from './auth';
import { isValidLatLng } from './coordinates';
import { getSpotPhotoFiles, validateSpotPhotos } from './spot-images';

/**
 * Adds a new stuff to the database.
 * @param stuff, an object with the following properties: name, quantity, owner, condition.
 */
export async function addStuff(stuff: { name: string; quantity: number; owner: string; condition: string }) {
  // console.log(`addStuff data: ${JSON.stringify(stuff, null, 2)}`);
  let condition: Condition = 'good';
  if (stuff.condition === 'poor') {
    condition = 'poor';
  } else if (stuff.condition === 'excellent') {
    condition = 'excellent';
  } else {
    condition = 'fair';
  }
  await prisma.stuff.create({
    data: {
      name: stuff.name,
      quantity: stuff.quantity,
      owner: stuff.owner,
      condition,
    },
  });
  // After adding, redirect to the list page
  redirect('/list');
}

// For adding new spots to the website
const noiseLevelMap: Record<number, NoiseLevel> = {
  1: NoiseLevel.LEVEL_1,
  2: NoiseLevel.LEVEL_2,
  3: NoiseLevel.LEVEL_3,
  4: NoiseLevel.LEVEL_4,
  5: NoiseLevel.LEVEL_5,
};

function toYesNoUnknown(value: string): YesNoUnknown {
  if (value === 'yes') return YesNoUnknown.yes;
  if (value === 'no') return YesNoUnknown.no;
  return YesNoUnknown.unknown;
}

function standing(value: string): Standing {
  if (value == 'freshman') return Standing.freshman;
  if (value == 'sophmore') return Standing.sophmore;
  if (value == 'junior') return Standing.junior;
  if (value == 'senior') return Standing.senior;
  if (value == 'masters') return Standing.masters;
  if (value == 'phd') return Standing.phd;
  return Standing.freshman;
};

function toCoverage(value: string): Coverage {
  if (value === 'OUTDOOR') return Coverage.OUTDOOR;
  if (value === 'OUTDOOR_COVERED') return Coverage.OUTDOOR_COVERED;
  return Coverage.INDOOR;
}

/**
 * Saves a student-submitted study spot (with optional photos) as PENDING.
 * Receives the Add Spot form's FormData so photo files can be uploaded.
 */
export async function addSpots(data: FormData) {
  const session = await auth();
  if (!session?.user?.email) throw new Error('Sign in to submit a study spot.');

  const getText = (key: string) => {
    const value = data.get(key);
    return typeof value === 'string' ? value.trim() : '';
  };

  // The form requires a map pin, but never trust the client: an admin cannot
  // approve a spot without valid coordinates, so reject bad ones here too.
  const rawLat = getText('lat');
  const rawLng = getText('lng');
  const lat = Number(rawLat);
  const lng = Number(rawLng);
  if (!rawLat || !rawLng || !isValidLatLng(lat, lng)) {
    throw new Error('Pick the spot location on the map.');
  }

  const photoError = validateSpotPhotos(data);
  if (photoError) throw new Error(photoError);
  const uploadedImages = getSpotPhotoFiles(data);

  const name = getText('name');
  if (!name || name.length > 160) throw new Error('Spot name must be between 1 and 160 characters.');
  const noiselvl = Number(data.get('noiselvl'));
  const mappedNoise = noiseLevelMap[noiselvl] ?? NoiseLevel.LEVEL_1;

  await prisma.spot.create({
    data: {
      status: SpotStatus.PENDING,
      name,
      description: getText('description') || null,
      location: getText('location') || null,
      lat,
      lng,
      coverage: toCoverage(getText('coverage')),
      outlets: toYesNoUnknown(getText('outlets')),
      foodAllowed: toYesNoUnknown(getText('foodAllowed')),
      microwave: toYesNoUnknown(getText('microwave')),
      groupstudy: toYesNoUnknown(getText('groupstudy')),
      ac: toYesNoUnknown(getText('ac')),
      printer: toYesNoUnknown(getText('printer')),
      computers: toYesNoUnknown(getText('computers')),
      whiteboard: toYesNoUnknown(getText('whiteboard')),
      projector: toYesNoUnknown(getText('projector')),
      chalkboard: toYesNoUnknown(getText('chalkboard')),
      windows: toYesNoUnknown(getText('windows')),
      tutors: toYesNoUnknown(getText('tutors')),
      freePaper: toYesNoUnknown(getText('freePaper')),
      largeFormatPrinter: toYesNoUnknown(getText('largeFormatPrinter')),
      nearBathroom: toYesNoUnknown(getText('nearBathroom')),
      nearWaterFountain: toYesNoUnknown(getText('nearWaterFountain')),
      nearVendingMachine: toYesNoUnknown(getText('nearVendingMachine')),
      nearFoodStore: toYesNoUnknown(getText('nearFoodStore')),
      nearBusStop: toYesNoUnknown(getText('nearBusStop')),
      nearShuttle: toYesNoUnknown(getText('nearShuttle')),
      noiselvl: mappedNoise,
      comments: getText('comments') || null,
      images: {
        create: await Promise.all(uploadedImages.map(async (image) => ({
          mimeType: image.type,
          data: Buffer.from(await image.arrayBuffer()),
        }))),
      },
    },
  });
  redirect('/spots/submitted');
}

export async function addProfiles(profile: {
  profilepic?: string;
  uhemail: string;
  username: string;
  firstName: string;
  lastName: string;
  major: string;
  standing: string;
}): Promise<{ error?: string }> {
  const data = {
    profilepic: profile.profilepic || null,
    uhemail: profile.uhemail,
    username: profile.username,
    firstName: profile.firstName,
    lastName: profile.lastName,
    major: profile.major,
    standing: standing(profile.standing),
  };

  try {
    await prisma.profile.upsert({
      where: { uhemail: profile.uhemail },
      update: data,
      create: data,
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return { error: 'That email or username is already in use.' };
    }
    throw error;
  }

  redirect('/schedule');
}



/**
 * Edits an existing stuff in the database.
 * @param stuff, an object with the following properties: id, name, quantity, owner, condition.
 */
export async function editStuff(stuff: Stuff) {
  // console.log(`editStuff data: ${JSON.stringify(stuff, null, 2)}`);
  await prisma.stuff.update({
    where: { id: stuff.id },
    data: {
      name: stuff.name,
      quantity: stuff.quantity,
      owner: stuff.owner,
      condition: stuff.condition,
    },
  });
  // After updating, redirect to the list page
  redirect('/list');
}

/**
 * Deletes an existing stuff from the database.
 * @param id, the id of the stuff to delete.
 */
export async function deleteStuff(id: number) {
  // console.log(`deleteStuff id: ${id}`);
  await prisma.stuff.delete({
    where: { id },
  });
  // After deleting, redirect to the list page
  redirect('/list');
}

/**
 * Creates a new user in the database.
 * @param credentials, an object with the following properties: email, password.
 */
export async function createUser(credentials: { email: string; password: string }) {
  // console.log(`createUser data: ${JSON.stringify(credentials, null, 2)}`);
  const password = await hash(credentials.password, 10);
  await prisma.user.create({
    data: {
      email: credentials.email,
      password,
    },
  });
}

/**
 * Changes the password of an existing user in the database.
 * @param credentials, an object with the following properties: email, password.
 */
export async function changePassword(credentials: { email: string; password: string }) {
  // console.log(`changePassword data: ${JSON.stringify(credentials, null, 2)}`);
  const password = await hash(credentials.password, 10);
  await prisma.user.update({
    where: { email: credentials.email },
    data: {
      password,
    },
  });
}

// 1. Update Username
export async function updateUsername(uhemail: string, newUsername: string) {
  await prisma.profile.update({
    where: { uhemail },
    data: { username: newUsername },
  });
  revalidatePath('/profile');
}

// 2. Update Email (updates both User login and Profile record)
export async function updateEmail(oldEmail: string, newEmail: string) {
  await prisma.$transaction([
    prisma.user.update({
      where: { email: oldEmail },
      data: { email: newEmail },
    }),
    prisma.profile.update({
      where: { uhemail: oldEmail },
      data: { uhemail: newEmail },
    }),
  ]);
  revalidatePath('/profile');
}

// 4. Update Profile Picture URL
export async function updateProfilePic(uhemail: string, profilepic: string) {
  await prisma.profile.update({
    where: { uhemail },
    data: { profilepic: profilepic || null },
  });
  revalidatePath('/profile');
}

export async function updateMajor(uhemail: string, major: string) {
  const trimmedMajor = major.trim();
  if (!trimmedMajor) throw new Error('Major is required.');
  await prisma.profile.update({
    where: { uhemail },
    data: { major: trimmedMajor },
  });
  revalidatePath('/profile');
}

// 3. Update Password (hashes password on User model)
export async function updatePassword(email: string, newPassword: string) {
  const hashedPassword = await hash(newPassword, 10);
  await prisma.user.update({
    where: { email },
    data: { password: hashedPassword },
  });
}

async function assertAdmin() {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) throw new Error('Authentication required');
  const user = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  if (user?.role !== Role.ADMIN) throw new Error('Administrator permissions required');
}

export async function deleteSpot(id: number) {
  await assertAdmin();
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error('Invalid spot ID');
  const linkedSessions = await prisma.meeting.count({ where: { spotId: id } });
  if (linkedSessions > 0) throw new Error('This spot has linked study sessions.');
  await prisma.spot.delete({ where: { id } });
  revalidatePath('/profile');
  revalidatePath('/dashboard');
  revalidatePath('/');
  revalidatePath('/spots/study-spot-overview');
  revalidatePath('/spots/[slug]', 'page');
  revalidatePath('/schedule');
}

export async function approveSpot(id: number) {
  await assertAdmin();
  const spot = await prisma.spot.findUnique({ where: { id }, select: { lat: true, lng: true, status: true } });
  if (!spot || spot.status !== SpotStatus.PENDING || spot.lat === null || spot.lng === null ||
    !Number.isFinite(spot.lat) || !Number.isFinite(spot.lng) ||
    Math.abs(spot.lat) > 90 || Math.abs(spot.lng) > 180) {
    throw new Error('A pending spot needs valid latitude and longitude before approval');
  }
  await prisma.spot.updateMany({ where: { id, status: SpotStatus.PENDING }, data: { status: SpotStatus.APPROVED } });
  revalidatePath('/dashboard');
  revalidatePath('/profile');
  revalidatePath('/spots');
}

export async function rejectSpot(id: number) {
  await assertAdmin();
  await prisma.spot.updateMany({ where: { id, status: SpotStatus.PENDING }, data: { status: SpotStatus.REJECTED } });
  revalidatePath('/dashboard');
  revalidatePath('/spots');
}

export async function getPendingSpots() {
  await assertAdmin();
  return prisma.spot.findMany({
    where: { status: SpotStatus.PENDING },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getApprovedSpots() {
  return prisma.spot.findMany({
    where: { status: SpotStatus.APPROVED },
    orderBy: { id: 'asc' },
  });
}

// User submits a suggested edit
export async function submitSpotEdit(data: FormData) {
  const session = await auth();
  if (!session?.user?.email) throw new Error('Sign in to report changes to a study spot.');

  const getText = (key: string) => {
    const value = data.get(key);
    return typeof value === 'string' ? value.trim() : '';
  };
  const spotId = Number(getText('spotId'));
  if (!Number.isSafeInteger(spotId) || spotId < 1) {
    throw new Error('Invalid study spot.');
  }
  const name = getText('name');
  if (!name || name.length > 160) {
    throw new Error('Spot name must be between 1 and 160 characters.');
  }
  const coverage = getText('coverage');
  if (!['INDOOR', 'OUTDOOR', 'OUTDOOR_COVERED'].includes(coverage)) {
    throw new Error('Select a valid coverage type.');
  }
  const photoError = validateSpotPhotos(data);
  if (photoError) throw new Error(photoError);
  const uploadedImages = getSpotPhotoFiles(data);

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });

  const mappedNoise = noiseLevelMap[Number(getText('noiselvl'))] ?? NoiseLevel.LEVEL_1;

  await prisma.spotEditRequest.create({
    data: {
      spotId,
      submittedByUserId: user?.id ?? null,
      status: SpotStatus.PENDING,
      name,
      description: getText('description') || null,
      location: getText('location') || null,
      coverage: toCoverage(coverage),
      outlets: toYesNoUnknown(getText('outlets')),
      foodAllowed: toYesNoUnknown(getText('foodAllowed')),
      microwave: toYesNoUnknown(getText('microwave')),
      groupstudy: toYesNoUnknown(getText('groupstudy')),
      ac: toYesNoUnknown(getText('ac')),
      printer: toYesNoUnknown(getText('printer')),
      computers: toYesNoUnknown(getText('computers')),
      whiteboard: toYesNoUnknown(getText('whiteboard')),
      projector: toYesNoUnknown(getText('projector')),
      chalkboard: toYesNoUnknown(getText('chalkboard')),
      windows: toYesNoUnknown(getText('windows')),
      tutors: toYesNoUnknown(getText('tutors')),
      freePaper: toYesNoUnknown(getText('freePaper')),
      largeFormatPrinter: toYesNoUnknown(getText('largeFormatPrinter')),
      nearBathroom: toYesNoUnknown(getText('nearBathroom')),
      nearWaterFountain: toYesNoUnknown(getText('nearWaterFountain')),
      nearVendingMachine: toYesNoUnknown(getText('nearVendingMachine')),
      nearFoodStore: toYesNoUnknown(getText('nearFoodStore')),
      nearBusStop: toYesNoUnknown(getText('nearBusStop')),
      nearShuttle: toYesNoUnknown(getText('nearShuttle')),
      noiselvl: mappedNoise,
      comments: getText('comments') || null,
      reason: getText('reason') || null,
      images: {
        create: await Promise.all(uploadedImages.map(async (image) => ({
          mimeType: image.type,
          data: Buffer.from(await image.arrayBuffer()),
        }))),
      },
    },
  });

  revalidatePath('/dashboard');
}

// Admin approves edit: copies changes onto the live Spot and marks request APPROVED
export async function approveSpotEdit(requestId: number) {
  await assertAdmin();

  await prisma.$transaction(async (transaction) => {
    const request = await transaction.spotEditRequest.findUnique({
      where: { id: requestId },
      include: { images: true },
    });

    if (!request || request.status !== SpotStatus.PENDING) {
      throw new Error('Edit request not found or already processed.');
    }

    await transaction.spot.update({
      where: { id: request.spotId },
      data: {
        name: request.name,
        description: request.description,
        location: request.location,
        coverage: request.coverage,
        outlets: request.outlets,
        foodAllowed: request.foodAllowed,
        microwave: request.microwave,
        groupstudy: request.groupstudy,
        ac: request.ac,
        printer: request.printer,
        computers: request.computers,
        whiteboard: request.whiteboard,
        projector: request.projector,
        chalkboard: request.chalkboard,
        windows: request.windows,
        tutors: request.tutors,
        freePaper: request.freePaper,
        largeFormatPrinter: request.largeFormatPrinter,
        nearBathroom: request.nearBathroom,
        nearWaterFountain: request.nearWaterFountain,
        nearVendingMachine: request.nearVendingMachine,
        nearFoodStore: request.nearFoodStore,
        nearBusStop: request.nearBusStop,
        nearShuttle: request.nearShuttle,
        noiselvl: request.noiselvl,
        ...(request.imageUrl !== null ? { imageUrl: request.imageUrl } : {}),
        comments: request.comments,
      },
    });

    if (request.images.length > 0) {
      await transaction.spotImage.createMany({
        data: request.images.map((image) => ({
          spotId: request.spotId,
          mimeType: image.mimeType,
          data: image.data,
        })),
      });
    }

    await transaction.spotEditRequest.update({
      where: { id: requestId },
      data: { status: SpotStatus.APPROVED },
    });
  });

  revalidatePath('/dashboard');
  revalidatePath('/spots');
  revalidatePath('/spots/study-spot-overview');
  revalidatePath('/spots/[slug]', 'page');
}

// Admin rejects edit
export async function rejectSpotEdit(requestId: number) {
  await assertAdmin();

  const updated = await prisma.spotEditRequest.update({
    where: { id: Number(requestId) },
    data: { status: SpotStatus.REJECTED },
  });

  console.log('Rejected edit request:', updated.id, updated.status);
  revalidatePath('/dashboard');
}
