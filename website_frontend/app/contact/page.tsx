import type { Metadata } from 'next';
import InfoPage from '@/components/InfoPage';
import { getSettings } from '@/lib/data';
import { buildMetadata } from '@/lib/metadata';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildMetadata({
  title: 'Contact',
  description: 'Contact the VEYLORA atelier for editorial, partnership or catalogue enquiries.',
  path: '/contact',
});

export default async function ContactPage() {
  const settings = await getSettings();
  const email = settings.contact_email;

  return (
    <InfoPage
      eyebrow="Client care"
      title="Contact the atelier"
      intro="For editorial enquiries, catalogue corrections, partnerships or press, write to us."
    >
      {email ? (
        <p>
          Email: <a href={`mailto:${email}`}>{email}</a>
        </p>
      ) : (
        <p>
          The contact address is being configured. In the meantime, reach us through{' '}
          <a href="https://www.instagram.com/veylora/" target="_blank" rel="noopener noreferrer">
            Instagram
          </a>{' '}
          or{' '}
          <a href="https://www.pinterest.com/veylora/" target="_blank" rel="noopener noreferrer">
            Pinterest
          </a>
          .
        </p>
      )}
      {settings.contact_phone && <p>Phone: {settings.contact_phone}</p>}
      {settings.contact_address && <p>Address: {settings.contact_address}</p>}
      <h2>Before you write</h2>
      <ul>
        <li>Order, delivery and return questions are handled by Amazon.in, not VEYLORA.</li>
        <li>If a listing has changed, include the product name and the page URL.</li>
        <li>We aim to reply within two working days.</li>
      </ul>
    </InfoPage>
  );
}
