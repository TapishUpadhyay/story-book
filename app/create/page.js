import { Suspense } from 'react';
import CreateClient from '@/components/CreateClient';

export const metadata = { title: 'Create a manga', description: 'Choose a book, a chapter and an art style, then generate your manga.' };

export default function Create() {
  return (
    <div className="wrap page">
      <h1>Create a manga</h1>
      <Suspense fallback={<p className="muted">Loading…</p>}>
        <CreateClient />
      </Suspense>
    </div>
  );
}
