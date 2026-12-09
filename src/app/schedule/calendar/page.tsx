import { notFound, redirect } from 'next/navigation';
import { SpotStatus } from '@prisma/client';
import ScheduleCalender from '@/components/ScheduleCalender';
import { auth } from '@/lib/auth';
import { loggedInProtectedPage } from '@/lib/page-protection';
import { prisma } from '@/lib/prisma';

type ScheduleCalendarPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const ScheduleCalendarPage = async ({ searchParams }: ScheduleCalendarPageProps) => {
  const session = await auth();
  loggedInProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );

  const search = await searchParams;
  const rawSpotId = Array.isArray(search.spot) ? search.spot[0] : search.spot;
  const spotId = Number(rawSpotId);

  if (!Number.isSafeInteger(spotId) || spotId <= 0) {
    redirect('/schedule');
  }

  // Only approved spots can be booked. A pending or rejected spot ID typed
  // into the URL is treated the same as a spot that does not exist.
  const spot = await prisma.spot.findFirst({
    where: { id: spotId, status: SpotStatus.APPROVED },
    select: { id: true, name: true, location: true },
  });
  if (!spot) notFound();

  // `location` is optional in the schema, so fall back to the required name.
  return <ScheduleCalender spotId={spot.id} spotName={spot.location ?? spot.name} />;
};

export default ScheduleCalendarPage;
