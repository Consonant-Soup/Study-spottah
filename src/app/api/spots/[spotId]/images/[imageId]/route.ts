import { SpotStatus } from '@prisma/client';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type SpotImageRouteProps = {
  params: Promise<{ spotId: string; imageId: string }>;
};

export async function GET(_request: Request, { params }: SpotImageRouteProps) {
  const { spotId: rawSpotId, imageId: rawImageId } = await params;
  const spotId = Number(rawSpotId);
  const imageId = Number(rawImageId);
  if (!Number.isSafeInteger(spotId) || spotId < 1 ||
      !Number.isSafeInteger(imageId) || imageId < 1) {
    return new NextResponse(null, { status: 404 });
  }

  const image = await prisma.spotImage.findFirst({
    where: {
      id: imageId,
      spotId,
      spot: { status: SpotStatus.APPROVED },
    },
    select: { data: true, mimeType: true },
  });
  if (!image) return new NextResponse(null, { status: 404 });

  return new NextResponse(new Uint8Array(image.data), {
    headers: {
      'Content-Type': image.mimeType,
      'Content-Disposition': 'inline',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
