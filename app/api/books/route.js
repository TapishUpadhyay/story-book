import { getUser } from '@/lib/auth';
import { json, fail } from '@/lib/api';
import { getJSON, listGet, hgetall } from '@/lib/store';

export async function GET() {
  const user = await getUser();
  if (!user) return fail('Sign in to continue.', 401);
  const ids = await listGet(`books:${user.id}`);
  const books = await Promise.all(
    ids.map(async (id) => {
      const b = await getJSON(`book:${id}`);
      if (!b) return null;
      const imgs = await hgetall(`img:${id}`);
      return {
        id,
        title: b.title,
        chapter: b.chapter,
        style: b.style,
        createdAt: b.createdAt,
        public: b.public,
        pages: b.pages.length,
        drawn: Object.keys(imgs).length,
        total: b.pages.length * 3,
      };
    })
  );
  return json({ books: books.filter(Boolean) });
}
