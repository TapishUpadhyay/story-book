const MAX_TOTAL = 1_500_000;
const CHAPTER_CAP = 40_000;

export const countWords = (s) => s.split(/\s+/).filter(Boolean).length;

export function stripGutenberg(t) {
  const start = t.match(/\*\*\* ?START OF[^\n]*\n/i);
  if (start) t = t.slice(start.index + start[0].length);
  const end = t.search(/\*\*\* ?END OF/i);
  if (end > 0) t = t.slice(0, end);
  return t;
}

export function splitChapters(raw) {
  const text = raw.replace(/\r/g, '').slice(0, MAX_TOTAL);
  const re = /^[ \t]*((?:chapter|book|part|stave|letter)\s+\S+[^\n]{0,60})$/gim;
  const marks = [];
  let m;
  while ((m = re.exec(text))) marks.push({ i: m.index, title: m[1].trim() });

  const chapters = [];
  for (let k = 0; k < marks.length; k++) {
    const body = text.slice(marks[k].i, marks[k + 1] ? marks[k + 1].i : text.length).trim();
    const words = countWords(body);
    if (words >= 300) chapters.push({ title: marks[k].title, words, text: body.slice(0, CHAPTER_CAP) });
  }
  if (chapters.length >= 2) return chapters.slice(0, 80);

  // No usable chapter headings: split into sections of about 3,000 words.
  const out = [];
  let pos = 0;
  while (pos < text.length && out.length < 80) {
    let end = Math.min(pos + 18_000, text.length);
    if (end < text.length) {
      const nl = text.indexOf('\n\n', end);
      if (nl !== -1 && nl - end < 2000) end = nl;
    }
    const body = text.slice(pos, end).trim();
    if (countWords(body) >= 200) out.push({ title: `Section ${out.length + 1}`, words: countWords(body), text: body.slice(0, CHAPTER_CAP) });
    pos = end;
  }
  return out;
}

// Keep prompts small: beginning, middle and end of long chapters.
export function sampleText(text, max = 14_000) {
  if (text.length <= max) return text;
  const a = Math.floor(max * 0.4);
  const b = Math.floor(max * 0.3);
  const mid = Math.floor(text.length / 2);
  return [text.slice(0, a), text.slice(mid - b / 2, mid + b / 2), text.slice(-b)].join('\n[...]\n');
}
