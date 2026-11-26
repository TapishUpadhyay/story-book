import { getUser } from '@/lib/auth';
import { json, fail } from '@/lib/api';
import { LIBRARY, gutenbergUrl } from '@/lib/library';
import { stripGutenberg, splitChapters } from '@/lib/text';

export const runtime = 'nodejs';
export const maxDuration = 60;

const get = (url) => fetch(url, { signal: AbortSignal.timeout(40_000), headers: { 'User-Agent': 'StoryBook/1.0' } });

export async function POST(req) {
  const user = await getUser();
  if (!user) return fail('Sign in to continue.', 401);

  let title = '';
  let author = '';
  let text = '';

  try {
    const type = req.headers.get('content-type') || '';
    if (type.includes('multipart/form-data')) {
      const file = (await req.formData()).get('file');
      if (!file || typeof file === 'string') return fail('Choose a PDF file.');
      if (file.size > 4 * 1024 * 1024) return fail('This PDF is over 4 MB. Upload a smaller file or one chapter at a time.', 413);
      if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') return fail('Only PDF files are supported.');
      const pdfParse = (await import('pdf-parse/lib/pdf-parse.js')).default;
      const parsed = await pdfParse(Buffer.from(await file.arrayBuffer()));
      text = parsed.text || '';
      title = (parsed.info?.Title || file.name.replace(/\.pdf$/i, '')).toString();
      author = (parsed.info?.Author || '').toString();
    } else {
      const body = await req.json();
      if (body.source === 'library') {
        const item = LIBRARY.find((b) => b.id === String(body.id));
        if (!item) return fail('That book is not in the library.', 404);
        const res = await get(gutenbergUrl(item.id));
        if (!res.ok) return fail('Could not download this book. Try again later.', 502);
        text = stripGutenberg(await res.text());
        title = item.title;
        author = item.author;
      } else if (body.source === 'archive') {
        const id = String(body.id || '');
        if (!/^[A-Za-z0-9._-]+$/.test(id)) return fail('Invalid Internet Archive id.');
        const meta = await (await get(`https://archive.org/metadata/${id}`)).json();
        const file = (meta.files || []).find((f) => f.name?.endsWith('_djvu.txt'));
        if (!file) return fail('This item has no readable text. Pick another edition or upload the PDF.', 422);
        const res = await get(`https://archive.org/download/${id}/${encodeURIComponent(file.name)}`);
        if (!res.ok) return fail('Could not download this book from the Internet Archive.', 502);
        text = await res.text();
        const t = meta.metadata?.title;
        const c = meta.metadata?.creator;
        title = (Array.isArray(t) ? t[0] : t) || id;
        author = (Array.isArray(c) ? c[0] : c) || '';
      } else {
        return fail('Unknown source.');
      }
    }
  } catch (e) {
    return fail('Could not read this book. Try a different source.', 502);
  }

  const chapters = splitChapters(text);
  if (!chapters.length) return fail('No readable text found. Scanned PDFs without a text layer are not supported.', 422);
  return json({ title, author, chapters });
}
