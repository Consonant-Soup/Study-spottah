import Link from 'next/link';
import { auth } from '@/lib/auth';
import { loggedInProtectedPage } from '@/lib/page-protection';

export default async function SpotSubmittedPage() {
  const session = await auth();
  loggedInProtectedPage(session as { user: { email: string; id: string; name: string } } | null);
  return (
    <main style={{ background: '#f4f5f1', minHeight: '70vh', padding: '70px 20px', color: '#000' }}>
      <section style={{ maxWidth: 700, margin: '0 auto', background: '#fff', border: '2px solid #111', padding: 35 }}>
        <p style={{ fontWeight: 900, fontSize: 12, letterSpacing: '.12em' }}>STUDY SPOTTAH / SUBMISSION RECEIVED</p>
        <h1 style={{ fontWeight: 900, fontSize: '2.5rem' }}>Thanks for sharing a spot!</h1>
        <p>Your study spot has been saved as <strong>Pending</strong>. An administrator will review the details, verify the map coordinates, and approve it before students can find it on the public map.</p>
        <Link href="/" style={{ display: 'inline-block', background: '#91a8eb', color: '#000', padding: '12px 18px', border: '2px solid #111', textDecoration: 'none', fontWeight: 800 }}>Return to the campus map →</Link>
      </section>
    </main>
  );
}
