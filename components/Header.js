'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { signIn, signOut, useSession } from 'next-auth/react';

const links = [
  { href: '/library', label: 'Library' },
  { href: '/create', label: 'Create' },
  { href: '/history', label: 'My books' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const { data: session, status } = useSession();
  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="wrap bar">
        <Link href="/" className="brand" onClick={close}>
          <span className="hanko" aria-hidden="true">物</span>
          Story Book
        </Link>
        <button className="menu-btn" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="main-nav" className={`main ${open ? 'open' : ''}`} aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={close} aria-current={path.startsWith(l.href) ? 'page' : undefined}>
              {l.label}
            </Link>
          ))}
          {status === 'authenticated' ? (
            <button className="btn ghost small" onClick={() => signOut({ callbackUrl: '/' })}>
              Sign out{session.user?.name ? ` (${session.user.name.split(' ')[0]})` : ''}
            </button>
          ) : (
            <button className="btn small" onClick={() => signIn('google')} disabled={status === 'loading'}>
              Sign in with Google
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
