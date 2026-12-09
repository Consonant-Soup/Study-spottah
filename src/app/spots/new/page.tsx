import { auth } from '@/lib/auth';
import { loggedInProtectedPage } from '@/lib/page-protection';
import { parseLatLng } from '@/lib/coordinates';
import AddSpotForm from '@/components/AddSpotForm';

type AddSpotPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function AddSpotPage({ searchParams }: AddSpotPageProps) {
  const session = await auth();
  loggedInProtectedPage(session as { user: { email: string; id: string; name: string } } | null);

  // When a student clicks the study-spot map, it links here with ?lat=&lng=
  // so the form starts with that pin already dropped.
  const search = await searchParams;
  const initialCoords = parseLatLng(search.lat, search.lng);

  return <main><AddSpotForm initialCoords={initialCoords} /></main>;
}
