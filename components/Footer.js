import { site } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap foot">
        <p>
          {site.name}. Only adapt books that are in the public domain or that you have the right to use.
        </p>
        {(site.email || site.phone) && (
          <p>
            {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
            {site.email && site.phone && ' | '}
            {site.phone && <a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}>{site.phone}</a>}
          </p>
        )}
      </div>
    </footer>
  );
}
