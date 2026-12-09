import { notFound, redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import EditSpotFrom from '@/components/EditSpotForm';

type EditSpotPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditSpotPage({ params }: EditSpotPageProps) {
  const { id } = await params;
  const spotId = Number(id);

  if (Number.isNaN(spotId)) {
    notFound();
  }

  const session = await auth();
  if (!session?.user) {
    redirect(`/auth/signin?callbackUrl=/spots/study-spot-overview/${spotId}/edit`);
  }

  const spot = await prisma.spot.findUnique({
    where: { id: spotId },
  });

  if (!spot) {
    notFound();
  }

  return <EditSpotFrom spot={spot} />;
}