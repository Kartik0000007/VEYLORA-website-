'use client';

import { useState } from 'react';
import { isValidEmail } from '@veylora/shared';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidEmail(email)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }
    setStatus('loading');
    setMessage('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'website' }),
      });
      if (!res.ok) {
        let detail = 'Could not subscribe right now.';
        try {
          const data = await res.json();
          if (data?.error) detail = data.error;
        } catch {
          /* ignore */
        }
        throw new Error(detail);
      }
      setStatus('success');
      setMessage('You are on the list. Welcome to the archive.');
      setEmail('');
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Could not subscribe right now.');
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-2" noValidate>
      <label htmlFor="newsletter-email" className="font-sans text-[10px] uppercase tracking-[0.2em] text-outline">
        Join the private list
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="field flex-1"
          aria-describedby="newsletter-status"
        />
        <button type="submit" className="btn-primary shrink-0" disabled={status === 'loading'}>
          {status === 'loading' ? 'Joining…' : 'Subscribe'}
        </button>
      </div>
      <p
        id="newsletter-status"
        role="status"
        aria-live="polite"
        className={`min-h-[18px] font-sans text-[11px] ${
          status === 'error' ? 'text-error' : status === 'success' ? 'text-primary' : 'text-outline'
        }`}
      >
        {message}
      </p>
    </form>
  );
}
