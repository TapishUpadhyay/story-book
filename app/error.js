'use client';
import Empty from '@/components/Empty';

export default function Error({ reset }) {
  return (
    <div className="wrap page">
      <Empty title="Something went wrong">
        <p>The page failed to load. Try again, and if it keeps happening come back in a few minutes.</p>
        <button className="btn" onClick={() => reset()}>Try again</button>
      </Empty>
    </div>
  );
}
