interface PageLoadingProps {
  label?: string;
  className?: string;
}

export default function PageLoading({
  label = 'Loading the content',
  className = '',
}: PageLoadingProps) {
  return (
    <div
      className={className ? `page-loading ${className}` : 'page-loading'}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <span className="page-loading-grid" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} />
        ))}
      </span>
      <p className="page-loading-text">{label}</p>
    </div>
  );
}
