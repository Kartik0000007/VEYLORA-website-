'use client';

export default function StatusBanner({
  type,
  message,
  onDismiss,
}: {
  type: 'success' | 'error' | 'info';
  message: string;
  onDismiss?: () => void;
}) {
  if (!message) return null;
  const styles =
    type === 'success'
      ? 'border-success/30 bg-success-bg text-success'
      : type === 'error'
        ? 'border-danger/30 bg-danger-bg text-danger'
        : 'border-line bg-panel-2 text-muted';

  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`mb-4 flex items-start justify-between gap-4 rounded-md border px-4 py-3 text-sm ${styles}`}>
      <p>{message}</p>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="shrink-0 text-xs uppercase tracking-wider opacity-70 hover:opacity-100">
          Dismiss
        </button>
      )}
    </div>
  );
}
