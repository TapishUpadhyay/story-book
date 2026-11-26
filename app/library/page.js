import Link from 'next/link';
import { LIBRARY } from '@/lib/library';

export const metadata = { title: 'Library', description: 'Ten public-domain classics ready to turn into manga.' };

export default function Library() {
  return (
    <div className="wrap page">
      <h1>Library</h1>
      <p className="muted">Public-domain classics. Pick one, then choose a chapter.</p>
      <ul className="shelf">
        {LIBRARY.map((b) => (
          <li key={b.id} className="spine">
            <h2>{b.title}</h2>
            <p className="by">{b.author}</p>
            <p>{b.blurb}</p>
            <Link className="btn small" href={`/create?book=${b.id}`}>Adapt this book</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
