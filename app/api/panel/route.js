import { getUser } from '@/lib/auth';
import { json, fail } from '@/lib/api';
import { getJSON, hset, hgetall } from '@/lib/store';
import { generateImage, panelPrompt } from '@/lib/ai';
import { saveImage } from '@/lib/images';

export const maxDuration = 60;

export async function POST(req) {
  const user = await getUser();
  if (!user) return fail('Sign in to continue.', 401);

  const { bookId, page, panel } = await req.json().catch(() => ({}));
  if (!/^[a-f0-9]{16}$/.test(String(bookId))) return fail('Invalid book.');
  const book = await getJSON(`book:${bookId}`);
  if (!book || book.owner !== user.id) return fail('Book not found.', 404);
  const pn = book.pages?.[page]?.panels?.[panel];
  if (!pn) return fail('Panel not found.', 404);

  const existing = (await hgetall(`img:${bookId}`))[`${page}-${panel}`];
  if (existing) return json({ url: existing });

  try {
    const { buffer, mime } = await generateImage(book.models.image, panelPrompt(book, pn));
    const ext = mime.includes('jpeg') ? 'jpg' : 'png';
    const url = await saveImage(`storybook/${bookId}/${page}-${panel}.${ext}`, buffer, mime);
    await hset(`img:${bookId}`, `${page}-${panel}`, url);
    return json({ url });
  } catch (e) {
    return fail(e.message || 'Image generation failed.', 502);
  }
}
