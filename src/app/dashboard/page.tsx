import { Role, SpotStatus } from '@prisma/client';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import PendingSpotReview from '@/components/PendingSpotReview';
import PendingEditReview from '@/components/PendingEditReview';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.email) redirect('/auth/signin');

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { role: true },
  });
  if (user?.role !== Role.ADMIN) redirect('/not-authorized');

  const [pendingSpots, approvedSpots, pendingEdits, userCount] = await Promise.all([
    prisma.spot.findMany({ where: { status: SpotStatus.PENDING }, orderBy: { createdAt: 'asc' } }),
    prisma.spot.findMany({ where: { status: SpotStatus.APPROVED }, orderBy: { name: 'asc' } }),
    prisma.spotEditRequest.findMany({
      where: { status: SpotStatus.PENDING },
      include: {
        spot: true,
        submittedBy: { select: { email: true } },
        images: { orderBy: { id: 'asc' } },
      },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.user.count(),
  ]);

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <div className={styles.kicker}>STUDY SPOTTAH / STAFF TOOLS</div>
        <div className={styles.headingRow}>
          <div>
            <h1>Dashboard<span className={styles.dot}>.</span></h1>
            <p>Approve student submissions, correct existing spots, and keep the UH Mānoa map accurate.</p>
          </div>
          <Link href="/schedule" className={styles.scheduleLink}>Go to scheduling ↗</Link>
        </div>

        <div className={styles.stats}>
          <div><strong>{pendingSpots.length}</strong><span>Pending review</span></div>
          <div><strong>{approvedSpots.length}</strong><span>Approved spots</span></div>
          <div><strong>{userCount}</strong><span>Registered users</span></div>
          <div><strong>{pendingEdits.length}</strong><span>Pending edits</span></div>
        </div>

        <section aria-labelledby="pending-heading">
          <div className={styles.sectionHeading}>
            <h2 id="pending-heading">Pending Spots</h2>
            <p>Review new submissions and reported spot changes. Save a draft, approve with coordinates, or reject.</p>
          </div>
          {pendingSpots.length > 0 || pendingEdits.length > 0 ? (
            <>
              {pendingSpots.map((spot) => (
                <PendingSpotReview key={`spot-${spot.id}`} spot={spot} mode="pending" />
              ))}
              {pendingEdits.map((req) => (
                <PendingEditReview key={`edit-${req.id}`} request={req} />
              ))}
            </>
          ) : (
            <div className={styles.empty}>
              <strong>All caught up!</strong>
              <p>No pending spots or reported edits are waiting for review.</p>
            </div>
          )}
        </section>

        <section aria-labelledby="approved-heading" className={styles.approvedSection}>
          <div className={styles.sectionHeading}>
            <h2 id="approved-heading">Approved Spots</h2>
            <p>View, edit, or permanently delete published locations. Edits remain approved.</p>
          </div>
          {approvedSpots.length > 0 ? (
            approvedSpots.map((spot) => (
              <PendingSpotReview key={`approved-${spot.id}`} spot={spot} mode="approved" />
            ))
          ) : (
            <div className={styles.empty}>
              <strong>No approved spots yet.</strong>
              <p>Approved submissions will appear here.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
