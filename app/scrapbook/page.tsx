import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import ScrapbookBook from '@/components/ScrapbookBook';
import { scrapbookGroups } from '@/lib/scrapbook-data';
import { SESSION_COOKIE, isValidSession } from './session';

// Server component: the scrapbook data is only sent in this route's (cookie-gated)
// response, never bundled into a public /_next/static chunk.
export default async function ScrapbookPage() {
  const cookieStore = await cookies();
  if (!isValidSession(cookieStore.get(SESSION_COOKIE)?.value)) {
    redirect('/scrapbook/unlock');
  }
  return <ScrapbookBook groups={scrapbookGroups} />;
}
