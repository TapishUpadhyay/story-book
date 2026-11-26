import { getJSON, hgetall } from './store';

export async function loadBook(id) {
  const book = await getJSON(`book:${id}`);
  if (!book) return null;
  const imgs = await hgetall(`img:${id}`);
  book.pages = book.pages.map((pg, p) => ({
    panels: pg.panels.map((pn, n) => ({ ...pn, image: imgs[`${p}-${n}`] || null })),
  }));
  return book;
}
