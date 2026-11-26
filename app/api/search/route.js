import { getUser } from '@/lib/auth';
import { json, fail } from '@/lib/api';

export async function GET(req) {
  const user = await getUser();
  if (!user) return fail('Sign in to continue.', 401);
  const q = (new URL(req.url).searchParams.get('q') || '').trim().slice(0, 120);
  if (q.length < 2) return fail('Type at least 2 characters.');
  const params = new URLSearchParams({
    q: `title:(${q.replace(/[()":]/g, ' ')}) AND mediatype:texts AND -collection:inlibrary`,
    rows: '8',
    output: 'json',
  });
  ['identifier', 'title', 'creator', 'year'].forEach((f) => params.append('fl[]', f));
  try {
    const res = await fetch(`https://archive.org/advancedsearch.php?${params}`, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error();
    const d = await res.json();
    const results = (d.response?.docs || []).map((x) => ({
      id: x.identifier,
      title: Array.isArray(x.title) ? x.title[0] : x.title,
      author: Array.isArray(x.creator) ? x.creator[0] : x.creator || '',
      year: x.year || '',
    }));
    return json({ results });
  } catch {
    return fail('Internet Archive did not respond. Try again in a moment.', 502);
  }
}
