'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn, useSession } from 'next-auth/react';
import { LIBRARY } from '@/lib/library';
import { LANGUAGES, STYLES } from '@/lib/site';
import { useToast } from './Providers';
import Empty from './Empty';

const TABS = [
  { id: 'library', label: 'Library' },
  { id: 'archive', label: 'Internet Archive' },
  { id: 'pdf', label: 'Upload PDF' },
];

export default function CreateClient() {
  const { status } = useSession();
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const preload = useRef(false);

  const [tab, setTab] = useState('library');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [loadingSource, setLoadingSource] = useState(false);
  const [source, setSource] = useState(null);
  const [chapter, setChapter] = useState(0);
  const [models, setModels] = useState(null);
  const [usage, setUsage] = useState(null);
  const [creating, setCreating] = useState(false);
  const [opts, setOpts] = useState({ style: STYLES[0], language: LANGUAGES[0], pages: 4, scriptModel: '', imageModel: '' });

  useEffect(() => {
    fetch('/api/models').then((r) => r.json()).then((m) => {
      setModels(m);
      setOpts((o) => ({ ...o, scriptModel: m.script[0]?.id || '', imageModel: m.image[0]?.id || '' }));
    });
  }, []);

  useEffect(() => {
    if (status !== 'authenticated') return;
    fetch('/api/usage').then((r) => r.json()).then((u) => !u.error && setUsage(u));
  }, [status]);

  async function loadSource(init) {
    setLoadingSource(true);
    setSource(null);
    try {
      const res = await fetch('/api/source', init);
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Could not load this book.');
      setSource(d);
      setChapter(0);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoadingSource(false);
    }
  }

  const fromJson = (body) => loadSource({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

  useEffect(() => {
    const id = params.get('book');
    if (id && status === 'authenticated' && !preload.current) {
      preload.current = true;
      fromJson({ source: 'library', id });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, params]);

  async function search(e) {
    e.preventDefault();
    setSearching(true);
    setResults(null);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setResults(d.results);
    } catch (err) {
      toast.error(err.message || 'Search failed.');
    } finally {
      setSearching(false);
    }
  }

  function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    loadSource({ method: 'POST', body: fd });
    e.target.value = '';
  }

  async function create() {
    const ch = source.chapters[chapter];
    setCreating(true);
    try {
      const res = await fetch('/api/script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: source.title, author: source.author, chapterTitle: ch.title, text: ch.text, ...opts }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Could not create the manga.');
      toast.success('Script ready. Drawing the panels now.');
      router.push(`/book/${d.id}`);
    } catch (e) {
      toast.error(e.message);
      setCreating(false);
    }
  }

  if (status === 'loading') return <p className="muted" role="status">Loading…</p>;
  if (status === 'unauthenticated') {
    return (
      <Empty title="Sign in to create manga">
        <p>Your books and daily page count are saved to your Google account.</p>
        <button className="btn" onClick={() => signIn('google')}>Sign in with Google</button>
      </Empty>
    );
  }
  if (models && (!models.script.length || !models.image.length)) {
    return (
      <Empty title="No AI models are set up">
        <p>The server needs at least one script model key and one image model key. See the README for the environment variables.</p>
      </Empty>
    );
  }

  return (
    <div className="stack">
      {usage && <p className="muted">{usage.used} of {usage.limit} pages used today.</p>}

      <section aria-labelledby="src-h" className="panel-box">
        <h2 id="src-h">1. Pick a book</h2>
        <div className="tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'library' && (
          <ul className="pick">
            {LIBRARY.map((b) => (
              <li key={b.id}>
                <span><strong>{b.title}</strong><br /><span className="muted">{b.author}</span></span>
                <button className="btn small" disabled={loadingSource} onClick={() => fromJson({ source: 'library', id: b.id })}>Use</button>
              </li>
            ))}
          </ul>
        )}

        {tab === 'archive' && (
          <>
            <form onSubmit={search} className="row">
              <label className="sr" htmlFor="q">Book title</label>
              <input id="q" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Book title" required minLength={2} />
              <button className="btn" disabled={searching}>{searching ? 'Searching…' : 'Search'}</button>
            </form>
            {results && results.length === 0 && <p className="muted">No free-to-read books matched. Try another title or upload the PDF.</p>}
            {results && results.length > 0 && (
              <ul className="pick">
                {results.map((r) => (
                  <li key={r.id}>
                    <span><strong>{r.title}</strong><br /><span className="muted">{r.author}{r.year ? `, ${r.year}` : ''}</span></span>
                    <button className="btn small" disabled={loadingSource} onClick={() => fromJson({ source: 'archive', id: r.id })}>Use</button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {tab === 'pdf' && (
          <div>
            <label className="btn" htmlFor="pdf">Choose a PDF</label>
            <input id="pdf" className="sr" type="file" accept="application/pdf,.pdf" onChange={upload} />
            <p className="muted">Up to 4 MB, with a text layer (not a scan).</p>
          </div>
        )}

        {loadingSource && <p className="muted" role="status">Reading the book…</p>}
      </section>

      {source && (
        <section aria-labelledby="opt-h" className="panel-box">
          <h2 id="opt-h">2. Choose the chapter and style</h2>
          <p><strong>{source.title}</strong>{source.author ? ` by ${source.author}` : ''}</p>
          <div className="grid2">
            <label>Chapter
              <select value={chapter} onChange={(e) => setChapter(Number(e.target.value))}>
                {source.chapters.map((c, i) => (
                  <option key={i} value={i}>{c.title} ({c.words.toLocaleString()} words)</option>
                ))}
              </select>
            </label>
            <label>Pages to draw (3 panels each)
              <input type="number" min="1" max="10" value={opts.pages} onChange={(e) => setOpts({ ...opts, pages: e.target.value })} />
            </label>
            <label>Art style
              <select value={opts.style} onChange={(e) => setOpts({ ...opts, style: e.target.value })}>
                {STYLES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label>Dialogue language
              <select value={opts.language} onChange={(e) => setOpts({ ...opts, language: e.target.value })}>
                {LANGUAGES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label>Script model
              <select value={opts.scriptModel} onChange={(e) => setOpts({ ...opts, scriptModel: e.target.value })}>
                {models?.script.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
            </label>
            <label>Image model
              <select value={opts.imageModel} onChange={(e) => setOpts({ ...opts, imageModel: e.target.value })}>
                {models?.image.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
            </label>
          </div>
          <button className="btn" onClick={create} disabled={creating}>{creating ? 'Writing the script…' : 'Create manga'}</button>
        </section>
      )}
    </div>
  );
}
