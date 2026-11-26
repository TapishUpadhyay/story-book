import { getUser } from '@/lib/auth';
import { json, fail } from '@/lib/api';
import { availableModels, generateScript, normalizeScript, scriptPrompt } from '@/lib/ai';
import { reserve, release, DAILY_LIMIT } from '@/lib/limits';
import { sampleText } from '@/lib/text';
import { setJSON, listAdd } from '@/lib/store';
import { STYLES, LANGUAGES } from '@/lib/site';

export const maxDuration = 60;

export async function POST(req) {
  const user = await getUser();
  if (!user) return fail('Sign in to continue.', 401);

  const b = await req.json().catch(() => ({}));
  const pages = Math.min(10, Math.max(1, parseInt(b.pages, 10) || 4));
  const style = STYLES.includes(b.style) ? b.style : STYLES[0];
  const language = LANGUAGES.includes(b.language) ? b.language : 'English';
  const models = availableModels();
  const scriptModel = models.script.find((m) => m.id === b.scriptModel)?.id;
  const imageModel = models.image.find((m) => m.id === b.imageModel)?.id;
  if (!scriptModel || !imageModel) return fail('Pick an available script model and image model.');
  if (typeof b.text !== 'string' || b.text.length < 200) return fail('This chapter has too little text.');

  const slot = await reserve(user.id, pages);
  if (!slot.ok) return fail(`Daily limit reached: ${slot.used} of ${DAILY_LIMIT} pages used. It resets at 00:00 UTC.`, 429);

  try {
    const raw = await generateScript(
      scriptModel,
      scriptPrompt({
        title: String(b.title || 'Untitled').slice(0, 200),
        author: String(b.author || '').slice(0, 200),
        chapterTitle: String(b.chapterTitle || '').slice(0, 200),
        text: sampleText(b.text),
        pages,
        style,
        language,
      })
    );
    const script = normalizeScript(raw, pages);
    const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const book = {
      id,
      owner: user.id,
      ownerName: user.name || '',
      title: String(b.title || script.title || 'Untitled').slice(0, 200),
      author: String(b.author || '').slice(0, 200),
      chapter: String(b.chapterTitle || '').slice(0, 200),
      style,
      language,
      public: false,
      createdAt: Date.now(),
      summary: script.summary,
      characters: script.characters,
      pages: script.pages,
      models: { script: scriptModel, image: imageModel },
    };
    await setJSON(`book:${id}`, book);
    await listAdd(`books:${user.id}`, id);
    return json({ id });
  } catch (e) {
    await release(user.id, pages);
    return fail(e.message || 'Script generation failed. Your pages were not used.', 502);
  }
}
