'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { NewsletterSubscriber } from '@veylora/shared';
import { formatDate } from '@veylora/shared';
import EmptyTable from '@/components/EmptyTable';
import LoadingRows from '@/components/LoadingRows';
import PageHeader from '@/components/PageHeader';
import StatusBanner from '@/components/StatusBanner';
import Icon from '@/components/Icon';
import { api, errorMessage, goToLogin, isUnauthorized } from '@/lib/api';

export default function NewsletterPage() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setSubscribers(await api.getNewsletterSubscribers());
    } catch (err) {
      if (isUnauthorized(err)) return goToLogin();
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return subscribers;
    return subscribers.filter(
      (subscriber) =>
        subscriber.email.toLowerCase().includes(term) ||
        (subscriber.source || '').toLowerCase().includes(term)
    );
  }, [subscribers, q]);

  async function remove(subscriber: NewsletterSubscriber) {
    const confirmed = window.confirm(
      `Remove “${subscriber.email}” from the newsletter list?\n\nThis permanently deletes the subscription record.`
    );
    if (!confirmed) return;
    setBusyId(subscriber.id);
    setError('');
    try {
      await api.deleteNewsletterSubscriber(subscriber.id);
      setNotice('Subscriber removed.');
      await load();
    } catch (err) {
      if (isUnauthorized(err)) return goToLogin();
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Audience"
        title="Newsletter"
        description="Addresses collected from the public archive newsletter form. Removing a subscriber deletes the record permanently."
      />

      {error && <StatusBanner type="error" message={error} onDismiss={() => setError('')} />}
      {notice && <StatusBanner type="success" message={notice} onDismiss={() => setNotice('')} />}

      <div className="card mb-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <label htmlFor="subscriber-search" className="sr-only">Search subscribers</label>
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id="subscriber-search"
            className="field pl-9"
            placeholder="Search email or source…"
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
        </div>
        <p className="text-[11px] uppercase tracking-wider text-muted">
          {loading ? 'Loading…' : `${visible.length} of ${subscribers.length} subscribers`}
        </p>
      </div>

      {loading ? (
        <LoadingRows label="Loading subscribers" />
      ) : visible.length === 0 ? (
        <EmptyTable
          title={q ? 'No subscribers match' : 'No subscribers yet'}
          description={q ? 'Try a different email or source.' : 'Subscriptions from the website will appear here.'}
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Source</th>
                <th>Status</th>
                <th>Joined</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((subscriber) => {
                const busy = busyId === subscriber.id;
                return (
                  <tr key={subscriber.id}>
                    <td className="text-sm text-ivory">{subscriber.email}</td>
                    <td className="text-xs text-muted">{subscriber.source || '—'}</td>
                    <td>
                      <span className={subscriber.is_active ? 'badge-success' : 'badge-muted'}>
                        {subscriber.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap text-[11px] text-muted">{formatDate(subscriber.created_at)}</td>
                    <td>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          className="btn-ghost px-2 py-1.5 hover:text-danger"
                          onClick={() => remove(subscriber)}
                          disabled={busy}
                          aria-label={`Remove ${subscriber.email}`}
                        >
                          <Icon name="trash" className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
