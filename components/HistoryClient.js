'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useToast } from './Providers';
import Empty from './Empty';

export default function HistoryClient() {
  const { status } = useSession();
  const toast = useToast();
  const [books, setBooks] = useState(null);

  useEffect(() => {
    if (status !== 'authenticated') return;
    fetch('/api/books')
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setBooks(d.books);
      })
      .catch((e) => {
        toast.error(e.message || 'Could not load your books.');
        setBooks([]);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function remove(id, title) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    const r = await fetch(`/api/books/${id}`, { method: 'DELETE' });
    if (r.ok) {
      setBooks((l) => l.filter((b) => b.id !== id));
      toast.success('Book deleted.');
    } else toast.error('Could not delete this book.');
  }

  if (status === 'loading' || (status === 'authenticated' && books === null)) return <p className="muted" role="status">Loading…</p>;
  if (status === 'unauthenticated') {
    return (
      <Empty title="Sign in to see your books">
        <button className="btn" onClick={() => signIn('google')}>Sign in with Google</button>
      </Empty>
    );
  }
  if (!books.length) {
    return (
      <Empty title="No books yet">
        <p>Manga you create appears here.</p>
        <Link className="btn" href="/create">Create your first manga</Link>
      </Empty>
    );
  }

  return (
    <ul className="shelf">
      {books.map((b) => (
        <li key={b.id} className="spine">
          <h2>{b.title}</h2>
          <p className="by">{b.chapter}</p>
          <p className="muted">
            {b.style}. {b.pages} pages, {b.drawn} of {b.total} panels drawn{b.public ? '. Shared.' : '.'}
          </p>
          <div className="actions">
            <Link className="btn small" href={`/book/${b.id}`}>{b.drawn < b.total ? 'Open and finish drawing' : 'Read'}</Link>
            <button className="btn ghost small" onClick={() => remove(b.id, b.title)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
