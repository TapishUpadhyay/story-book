export default function Empty({ title, children }) {
  return (
    <div className="empty">
      <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
        <rect x="14" y="10" width="36" height="44" rx="6" fill="#262F4D" stroke="#E9A23B" strokeWidth="2" />
        <path d="M14 24h36M14 40h36" stroke="#E9A23B" strokeWidth="2" />
        <path d="M32 4v6M32 54v6" stroke="#E9A23B" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <h2>{title}</h2>
      <div className="empty-body">{children}</div>
    </div>
  );
}
