'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from './Providers';
import Empty from './Empty';

const key = (p, n) => `${p}-${n}`;

function Panel({ panel, wide, err, owner, retry }) {
  return (
    <figure className={`panel ${wide ? 'wide' : ''}`}>
      {panel.image ? (
        <img src={panel.image} alt={panel.scene} crossOrigin="anonymous" />
      ) : (
        <div className="ph">
          {err ? (
            <>
              <p>{err}</p>
              {owner && <button className="btn small" onClick={retry}>Retry this panel</button>}
            </>
          ) : (
            <p>{owner ? 'Drawing…' : 'Not drawn yet'}</p>
          )}
        </div>
      )}
      {panel.caption && <figcaption className="cap">{panel.caption}</figcaption>}
      {panel.dialogue.length > 0 && (
        <div className="bubbles">
          {panel.dialogue.map((d, i) => (
            <p key={i} className="bubble">{d.who && <b>{d.who}: </b>}{d.text}</p>
          ))}
        </div>
      )}
    </figure>
  );
}

function MangaPage({ page, p, rtl, failed, owner, retry }) {
  return (
    <div className={`mpage ${rtl ? 'rtl' : ''}`}>
      <Panel panel={page.panels[0]} wide err={failed[key(p, 0)]} owner={owner} retry={() => retry(p, 0)} />
      <div className="row">
        <Panel panel={page.panels[1]} err={failed[key(p, 1)]} owner={owner} retry={() => retry(p, 1)} />
        <Panel panel={page.panels[2]} err={failed[key(p, 2)]} owner={owner} retry={() => retry(p, 2)} />
      </div>
    </div>
  );
}

export default function Reader({ id }) {
  const toast = useToast();
  const [book, setBook] = useState(null);
  const [state, setState] = useState('loading');
  const [idx, setIdx] = useState(0);
  const [rtl, setRtl] = useState(true);
  const [failed, setFailed] = useState({});
  const [exporting, setExporting] = useState(false);
  const started = useRef(false);
  const exportRef = useRef(null);

  useEffect(() => {
    fetch(`/api/books/${id}`)
      .then(async (r) => {
        if (r.status === 404) return setState('missing');
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setBook(d);
        setState('ready');
        document.title = `${d.title} | Story Book`;
      })
      .catch(() => setState('error'));
  }, [id]);

  const setImage = (p, n, url) =>
    setBook((b) => ({
      ...b,
      pages: b.pages.map((pg, i) =>
        i !== p ? pg : { panels: pg.panels.map((pn, j) => (j === n ? { ...pn, image: url } : pn)) }
      ),
    }));

  const runQueue = useCallback(
    async (jobs) => {
      let next = 0;
      let bad = 0;
      const worker = async () => {
        while (next < jobs.length) {
          const [p, n] = jobs[next++];
          try {
            const r = await fetch('/api/panel', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ bookId: id, page: p, panel: n }),
            });
            const d = await r.json();
            if (!r.ok) throw new Error(d.error || 'This panel failed.');
            setImage(p, n, d.url);
            setFailed((f) => {
              const c = { ...f };
              delete c[key(p, n)];
              return c;
            });
          } catch (e) {
            bad++;
            setFailed((f) => ({ ...f, [key(p, n)]: e.message }));
          }
        }
      };
      await Promise.all([worker(), worker()]);
      if (bad) toast.error(`${bad} panel${bad > 1 ? 's' : ''} failed. Use "Retry this panel" on each one.`);
      else toast.success('All panels are drawn.');
    },
    [id, toast]
  );

  useEffect(() => {
    if (state !== 'ready' || !book.isOwner || started.current) return;
    started.current = true;
    const jobs = [];
    book.pages.forEach((pg, p) => pg.panels.forEach((pn, n) => !pn.image && jobs.push([p, n])));
    if (jobs.length) runQueue(jobs);
  }, [state, book, runQueue]);

  useEffect(() => {
    const onKey = (e) => {
      if (!book || e.target.closest('input,select,textarea')) return;
      const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
      const back = rtl ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === forward) setIdx((i) => Math.min(book.pages.length - 1, i + 1));
      if (e.key === back) setIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [book, rtl]);

  useEffect(() => {
    if (!exporting) return;
    (async () => {
      try {
        const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);
        const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
        const W = pdf.internal.pageSize.getWidth();
        const H = pdf.internal.pageSize.getHeight();
        const els = exportRef.current.querySelectorAll('.export-page');
        for (let i = 0; i < els.length; i++) {
          const canvas = await html2canvas(els[i], { backgroundColor: '#ffffff', useCORS: true, scale: 1.5 });
          const ratio = Math.min(W / canvas.width, H / canvas.height);
          const w = canvas.width * ratio;
          const h = canvas.height * ratio;
          if (i > 0) pdf.addPage();
          pdf.addImage(canvas.toDataURL('image/jpeg', 0.85), 'JPEG', (W - w) / 2, (H - h) / 2, w, h);
        }
        pdf.save(`${book.title.replace(/[^\w]+/g, '-').toLowerCase() || 'manga'}.pdf`);
        toast.success('PDF downloaded.');
      } catch {
        toast.error('The PDF could not be created. Wait for all panels to finish, then try again.');
      } finally {
        setExporting(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exporting]);

  async function share() {
    const next = !book.public;
    const r = await fetch(`/api/books/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ public: next }) });
    if (!r.ok) return toast.error('Could not change sharing.');
    setBook({ ...book, public: next });
    if (next) {
      try {
        await navigator.clipboard.writeText(`${location.origin}/book/${id}`);
        toast.success('Sharing is on. The link is copied.');
      } catch {
        toast.success('Sharing is on. Copy the link from the address bar.');
      }
    } else toast.success('Sharing is off. Only you can open this book.');
  }

  if (state === 'loading') return <p className="muted" role="status">Loading…</p>;
  if (state === 'missing')
    return (
      <Empty title="Book not found">
        <p>It does not exist, was deleted, or is private. If it is yours, sign in with the Google account that created it.</p>
        <Link className="btn" href="/library">Back to the library</Link>
      </Empty>
    );
  if (state === 'error')
    return (
      <Empty title="Could not load this book">
        <button className="btn" onClick={() => location.reload()}>Try again</button>
      </Empty>
    );

  const total = book.pages.length * 3;
  const done = book.pages.reduce((a, pg) => a + pg.panels.filter((x) => x.image).length, 0);
  const retry = (p, n) => runQueue([[p, n]]);

  return (
    <div>
      <div className="reader-head">
        <div>
          <h1>{book.title}</h1>
          <p className="muted">{book.chapter}. {book.style}.</p>
          {book.summary && <p className="summary">{book.summary}</p>}
        </div>
        <div className="actions">
          <button className="btn ghost small" onClick={() => setRtl(!rtl)}>Read {rtl ? 'right to left' : 'left to right'}</button>
          <button className="btn small" onClick={() => setExporting(true)} disabled={exporting || done === 0}>
            {exporting ? 'Building PDF…' : 'Download PDF'}
          </button>
          {book.isOwner && <button className="btn ghost small" onClick={share}>{book.public ? 'Stop sharing' : 'Share link'}</button>}
        </div>
      </div>

      {done < total && book.isOwner && (
        <p className="progress" role="status">Drawing: {done} of {total} panels. You can leave and come back to finish.</p>
      )}

      <MangaPage page={book.pages[idx]} p={idx} rtl={rtl} failed={failed} owner={book.isOwner} retry={retry} />

      <div className="pager">
        <button className="btn ghost small" onClick={() => setIdx(idx - 1)} disabled={idx === 0}>Previous page</button>
        <span>Page {idx + 1} of {book.pages.length}</span>
        <button className="btn ghost small" onClick={() => setIdx(idx + 1)} disabled={idx === book.pages.length - 1}>Next page</button>
      </div>

      {exporting && (
        <div className="export-root" ref={exportRef} aria-hidden="true">
          {book.pages.map((pg, p) => (
            <div key={p} className="export-page">
              <MangaPage page={pg} p={p} rtl={rtl} failed={{}} owner={false} retry={() => {}} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
