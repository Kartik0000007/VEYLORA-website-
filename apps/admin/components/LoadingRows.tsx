export default function LoadingRows({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="card flex items-center justify-center gap-3 px-6 py-14 text-muted">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-gold" aria-hidden />
      <span className="text-[11px] uppercase tracking-caps">{label}</span>
    </div>
  );
}
