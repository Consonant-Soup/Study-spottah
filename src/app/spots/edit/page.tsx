import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma'; 
import EditSpotForm from '@/components/EditSpotForm'; 

interface EditSpotPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditSpotPage({ params }: EditSpotPageProps) {
  const { id } = await params;
  const spotId = Number(id);

  if (Number.isNaN(spotId)) {
    notFound();
  }

  const spot = await prisma.spot.findUnique({
    where: { id: spotId },
  });

  if (!spot) {
    notFound();
  }

  return <EditSpotForm spot={spot} />;
}