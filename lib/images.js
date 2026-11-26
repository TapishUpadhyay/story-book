import { put } from '@vercel/blob';

// Uses Vercel Blob when configured, otherwise returns a data URL (fine for local dev only).
export async function saveImage(path, buffer, mime) {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const r = await put(path, buffer, { access: 'public', contentType: mime, addRandomSuffix: true });
    return r.url;
  }
  return `data:${mime};base64,${buffer.toString('base64')}`;
}
