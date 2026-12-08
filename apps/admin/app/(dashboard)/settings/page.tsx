'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { SETTINGS_KEYS, SETTINGS_LABELS, type SiteSettings } from '@veylora/shared';
import LoadingRows from '@/components/LoadingRows';
import PageHeader from '@/components/PageHeader';
import StatusBanner from '@/components/StatusBanner';
import { api, errorMessage, goToLogin, isUnauthorized } from '@/lib/api';

const GROUPS: Array<{ title: string; description: string; keys: string[] }> = [
  {
    title: 'Brand',
    description: 'Identity used across the public archive.',
    keys: ['site_name', 'site_tagline', 'logo_url', 'favicon_url', 'footer_description'],
  },
  {
    title: 'Hero & sections',
    description: 'The homepage headline and section headings.',
    keys: ['hero_headline', 'hero_subhead', 'hero_image', 'featured_section_heading', 'trending_section_heading', 'editorial_section_heading'],
  },
  {
    title: 'Contact',
    description: 'Shown on the public contact page.',
    keys: ['contact_email', 'contact_phone', 'contact_address'],
  },
  {
    title: 'Trust & social',
    description: 'Disclosure copy, social profiles and archive figures.',
    keys: ['affiliate_disclosure', 'social_media_links', 'curated_pieces_count', 'aesthetics_count', 'amazon_verified'],
  },
  {
    title: 'SEO defaults',
    description: 'Fallbacks for pages without their own metadata.',
    keys: ['seo_default_title', 'seo_default_description'],
  },
];

const LONG_FIELDS = new Set([
  'footer_description',
  'affiliate_disclosure',
  'seo_default_description',
  'social_media_links',
]);

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>({});
  const [original, setOriginal] = useState<SiteSettings>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const loaded = await api.getSettings();
      setSettings(loaded);
      setOriginal(loaded);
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

  const dirtyKeys = useMemo(
    () => SETTINGS_KEYS.filter((key) => (settings[key] ?? '') !== (original[key] ?? '')),
    [settings, original]
  );

  function update(key: string, value: string) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (dirtyKeys.length === 0) return;

    setSaving(true);
    setError('');
    setNotice('');
    const failures: string[] = [];
    const savedValues: SiteSettings = { ...original };

    for (const key of dirtyKeys) {
      try {
        await api.updateSetting(key, settings[key] ?? '');
        savedValues[key] = settings[key] ?? '';
      } catch (err) {
        if (isUnauthorized(err)) {
          goToLogin();
          return;
        }
        failures.push(`${SETTINGS_LABELS[key] || key}: ${errorMessage(err)}`);
      }
    }

    if (failures.length > 0) {
      setError(`Some settings could not be saved. ${failures.join(' ')}`);
    } else {
      setNotice('Settings saved.');
    }

    setOriginal(savedValues);
    setSaving(false);
  }

  function reset() {
    setSettings(original);
    setError('');
    setNotice('');
  }

  return (
    <div>
      <PageHeader
        eyebrow="Configuration"
        title="Website settings"
        description="These values are read by the public website. Only changed fields are written when you save."
      />

      {error && <StatusBanner type="error" message={error} onDismiss={() => setError('')} />}
      {notice && <StatusBanner type="success" message={notice} onDismiss={() => setNotice('')} />}

      {loading ? (
        <LoadingRows label="Loading settings" />
      ) : (
        <form onSubmit={save} className="space-y-6">
          {GROUPS.map((group) => (
            <section key={group.title} className="card p-5">
              <div className="mb-4 border-b border-line pb-3">
                <h2 className="font-serif text-lg text-ivory">{group.title}</h2>
                <p className="mt-1 text-[11px] text-muted">{group.description}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {group.keys.map((key) => {
                  const id = `setting-${key}`;
                  const isLong = LONG_FIELDS.has(key);
                  return (
                    <div key={key} className={isLong ? 'sm:col-span-2' : undefined}>
                      <label htmlFor={id} className="label">
                        {SETTINGS_LABELS[key] || key}
                      </label>
                      {isLong ? (
                        <textarea
                          id={id}
                          className="field min-h-[90px]"
                          value={settings[key] ?? ''}
                          onChange={(event) => update(key, event.target.value)}
                        />
                      ) : (
                        <input
                          id={id}
                          className="field"
                          value={settings[key] ?? ''}
                          onChange={(event) => update(key, event.target.value)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          <div className="sticky bottom-4 flex flex-col gap-3 rounded-lg border border-line bg-panel/95 p-4 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] uppercase tracking-wider text-muted">
              {dirtyKeys.length === 0 ? 'No unsaved changes' : `${dirtyKeys.length} field(s) changed`}
            </p>
            <div className="flex gap-2">
              <button type="button" className="btn-secondary" onClick={reset} disabled={dirtyKeys.length === 0 || saving}>
                Reset
              </button>
              <button type="submit" className="btn-primary" disabled={dirtyKeys.length === 0 || saving}>
                {saving ? 'Saving…' : 'Save settings'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
