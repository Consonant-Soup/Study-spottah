import { Role } from '@prisma/client';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

type EditImageRouteProps = {
  params: Promise<{ requestId: string; imageId: string }>;
};

export async function GET(_request: Request, { params }: EditImageRouteProps) {
  const { requestId: rawRequestId, imageId: rawImageId } = await params;
  const requestId = Number(rawRequestId);
  const imageId = Number(rawImageId);
  if (!Number.isSafeInteger(requestId) || requestId < 1 ||
      !Number.isSafeInteger(imageId) || imageId < 1) {
    return new NextResponse(null, { status: 404 });
  }

  const session = await auth();
  const email = session?.user?.email;
  if (!email) return new NextResponse(null, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { email },
    select: { role: true },
  });
  if (user?.role !== Role.ADMIN) return new NextResponse(null, { status: 403 });

  const image = await prisma.spotEditImage.findFirst({
    where: { id: imageId, requestId },
    select: { data: true, mimeType: true },
  });
  if (!image) return new NextResponse(null, { status: 404 });

  return new NextResponse(new Uint8Array(image.data), {
    headers: {
      'Content-Type': image.mimeType,
      'Content-Disposition': 'inline',
      'Cache-Control': 'private, max-age=60',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
