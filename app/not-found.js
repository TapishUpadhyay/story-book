import Link from 'next/link';
import Empty from '@/components/Empty';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="wrap page">
      <Empty title="This path leads nowhere">
        <p>The page you opened does not exist or has moved.</p>
        <Link className="btn" href="/">Back to the village</Link>
      </Empty>
    </div>
  );
}
