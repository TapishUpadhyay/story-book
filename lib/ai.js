// Multi-model layer. Each provider switches on when its API key is set.
const env = process.env;

export function availableModels() {
  const script = [];
  const image = [];
  if (env.ANTHROPIC_API_KEY) script.push({ id: 'claude', label: 'Claude' });
  if (env.OPENAI_API_KEY) {
    script.push({ id: 'openai', label: 'OpenAI GPT' });
    image.push({ id: 'openai', label: 'OpenAI Images' });
  }
  if (env.GEMINI_API_KEY) {
    script.push({ id: 'gemini', label: 'Google Gemini' });
    image.push({ id: 'gemini', label: 'Gemini Images' });
  }
  return { script, image };
}

async function post(url, headers, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(55_000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || data?.error || `AI request failed (${res.status})`;
    throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
  }
  return data;
}

const SYSTEM = 'You adapt prose into manga scripts. Reply with a single JSON object only, no commentary and no code fences.';

export function scriptPrompt({ title, author, chapterTitle, text, pages, style, language }) {
  return `Adapt the chapter below into a manga of exactly ${pages} pages with 3 panels per page.
Book: ${title}${author ? ` by ${author}` : ''}
Chapter: ${chapterTitle}
Art style: ${style}
Write captions and dialogue in ${language}. Write every "scene" in English as a purely visual description.
Rules: stay faithful to the chapter's events and characters. Keep dialogue short (max 18 words per line, max 2 lines per panel). Describe each recurring character's look once in "characters" and use their name in scenes. Scenes must not ask for any text or lettering.
JSON shape:
{"title":"","summary":"","characters":[{"name":"","look":""}],"pages":[{"panels":[{"scene":"","caption":"","dialogue":[{"who":"","text":""}]}]}]}

Chapter text:
"""
${text}
"""`;
}

export async function generateScript(provider, prompt) {
  let raw;
  if (provider === 'claude') {
    const d = await post(
      'https://api.anthropic.com/v1/messages',
      { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      { model: env.ANTHROPIC_MODEL || 'claude-sonnet-5-5', max_tokens: 8000, system: SYSTEM, messages: [{ role: 'user', content: prompt }] }
    );
    raw = d.content?.map((b) => b.text || '').join('') || '';
  } else if (provider === 'openai') {
    const d = await post(
      'https://api.openai.com/v1/chat/completions',
      { Authorization: `Bearer ${env.OPENAI_API_KEY}` },
      { model: env.OPENAI_TEXT_MODEL || 'gpt-4.1', response_format: { type: 'json_object' }, messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: prompt }] }
    );
    raw = d.choices?.[0]?.message?.content || '';
  } else if (provider === 'gemini') {
    const model = env.GEMINI_TEXT_MODEL || 'gemini-2.5-flash';
    const d = await post(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`,
      {},
      { systemInstruction: { parts: [{ text: SYSTEM }] }, contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }
    );
    raw = d.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  } else {
    throw new Error('Unknown script model');
  }
  const a = raw.indexOf('{');
  const b = raw.lastIndexOf('}');
  if (a === -1 || b === -1) throw new Error('The model did not return a script. Try again.');
  return JSON.parse(raw.slice(a, b + 1));
}

// Force exactly `pages` pages with 3 panels each.
export function normalizeScript(s, pages) {
  const str = (v) => (typeof v === 'string' ? v : '');
  const outPages = [];
  for (let p = 0; p < pages; p++) {
    const src = s.pages?.[p]?.panels || [];
    const panels = [];
    for (let n = 0; n < 3; n++) {
      const pn = src[n] || {};
      panels.push({
        scene: str(pn.scene) || 'A quiet establishing shot of the story setting',
        caption: str(pn.caption),
        dialogue: (Array.isArray(pn.dialogue) ? pn.dialogue : []).slice(0, 2).map((d) => ({ who: str(d.who), text: str(d.text) })),
      });
    }
    outPages.push({ panels });
  }
  return {
    title: str(s.title),
    summary: str(s.summary),
    characters: (Array.isArray(s.characters) ? s.characters : []).slice(0, 6).map((c) => ({ name: str(c.name), look: str(c.look) })),
    pages: outPages,
  };
}

export function panelPrompt(book, panel) {
  const chars = book.characters.map((c) => `${c.name}: ${c.look}`).join('; ');
  return `Black and white manga panel, ${book.style}, clean ink linework with screentones, dynamic composition. Scene: ${panel.scene}. ${chars ? `Characters (keep consistent): ${chars}.` : ''} Do not draw any text, letters, speech bubbles or captions.`;
}

export async function generateImage(provider, prompt) {
  if (provider === 'openai') {
    const d = await post(
      'https://api.openai.com/v1/images/generations',
      { Authorization: `Bearer ${env.OPENAI_API_KEY}` },
      { model: env.OPENAI_IMAGE_MODEL || 'gpt-image-1', prompt, size: '1024x1024', quality: 'low', n: 1 }
    );
    const b64 = d.data?.[0]?.b64_json;
    if (!b64) throw new Error('No image returned');
    return { buffer: Buffer.from(b64, 'base64'), mime: 'image/png' };
  }
  if (provider === 'gemini') {
    const model = env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image';
    const d = await post(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`,
      {},
      { contents: [{ parts: [{ text: prompt }] }] }
    );
    const part = d.candidates?.[0]?.content?.parts?.find((p) => p.inlineData || p.inline_data);
    const inline = part?.inlineData || part?.inline_data;
    if (!inline?.data) throw new Error('No image returned');
    return { buffer: Buffer.from(inline.data, 'base64'), mime: inline.mimeType || inline.mime_type || 'image/png' };
  }
  throw new Error('Unknown image model');
}
