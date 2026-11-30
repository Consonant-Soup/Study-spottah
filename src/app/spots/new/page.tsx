import { auth } from '@/lib/auth';
import { loggedInProtectedPage } from '@/lib/page-protection';
import AddSpotForm from '@/components/AddSpotForm';

export default async function AddSpotPage() {
  const session = await auth();
  loggedInProtectedPage(session as { user: { email: string; id: string; name: string } } | null);
  return <main><AddSpotForm /></main>;
}
