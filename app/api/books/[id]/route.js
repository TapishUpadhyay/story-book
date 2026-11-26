import { getUser } from '@/lib/auth';
import { json, fail } from '@/lib/api';
import { loadBook } from '@/lib/books';
import { getJSON, setJSON, del, listRemove } from '@/lib/store';

const valid = (id) => /^[a-f0-9]{16}$/.test(id);

export async function GET(_req, { params }) {
  const { id } = await params;
  if (!valid(id)) return fail('Book not found.', 404);
  const user = await getUser();
  const book = await loadBook(id);
  const isOwner = Boolean(user && book && book.owner === user.id);
  if (!book || (!isOwner && !book.public)) return fail('This book does not exist or is private.', 404);
  const { owner, ...safe } = book;
  return json({ ...safe, isOwner });
}

export async function PATCH(req, { params }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) return fail('Sign in to continue.', 401);
  const book = valid(id) ? await getJSON(`book:${id}`) : null;
  if (!book || book.owner !== user.id) return fail('Book not found.', 404);
  const body = await req.json().catch(() => ({}));
  book.public = Boolean(body.public);
  await setJSON(`book:${id}`, book);
  return json({ public: book.public });
}

export async function DELETE(_req, { params }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) return fail('Sign in to continue.', 401);
  const book = valid(id) ? await getJSON(`book:${id}`) : null;
  if (!book || book.owner !== user.id) return fail('Book not found.', 404);
  await del(`book:${id}`);
  await del(`img:${id}`);
  await listRemove(`books:${user.id}`, id);
  return json({ ok: true });
}
