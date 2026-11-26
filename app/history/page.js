import HistoryClient from '@/components/HistoryClient';

export const metadata = { title: 'My books', description: 'Your generated manga.' };

export default function History() {
  return (
    <div className="wrap page">
      <h1>My books</h1>
      <HistoryClient />
    </div>
  );
}
