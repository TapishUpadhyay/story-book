import Reader from '@/components/Reader';

export const metadata = { title: 'Manga reader' };

export default async function BookPage({ params }) {
  const { id } = await params;
  return (
    <div className="wrap page reader-page">
      <Reader id={id} />
    </div>
  );
}
