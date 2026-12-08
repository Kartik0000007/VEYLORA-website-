import Link from 'next/link';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

export default function EmptyState({ title, description, actionLabel, actionHref }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-outline-variant/50 bg-surface-container-low/50 px-6 py-20 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-primary/30 text-2xl text-primary" aria-hidden>
        ◆
      </div>
      <h3 className="font-serif text-2xl text-on-surface">{title}</h3>
      <p className="mt-2 max-w-md font-sans text-sm leading-6 text-on-surface-variant">{description}</p>
      {actionLabel && actionHref && (
        <Link href={actionHref} className="btn-outline mt-6">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
