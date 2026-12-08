import type { Metadata } from 'next';
import InfoPage from '@/components/InfoPage';
import { buildMetadata } from '@/lib/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Terms & Conditions',
  description: 'Terms governing use of the VEYLORA curated fashion archive.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <InfoPage eyebrow="Legal" title="Terms &amp; conditions" intro="Last updated: December 2026.">
      <p>
        By using VEYLORA you agree to these terms. The archive is provided for discovery and editorial purposes.
      </p>
      <h2>Use of the archive</h2>
      <p>
        You may browse, link to and share the archive for personal, non-commercial use. You may not scrape, republish or
        resell content without written permission.
      </p>
      <h2>Product information</h2>
      <p>
        Product names, descriptions, prices and availability are provided as a convenience. VEYLORA does not warrant
        that any listing on Amazon.in remains accurate, available or unchanged. The Amazon.in listing governs.
      </p>
      <h2>Affiliate relationship</h2>
      <p>
        VEYLORA participates in the Amazon Associates programme. See the <a href="/affiliate-disclosure">affiliate
        disclosure</a> for details.
      </p>
      <h2>Limitation of liability</h2>
      <p>
        To the maximum extent permitted by law, VEYLORA is not liable for losses arising from purchases made on
        Amazon.in or from reliance on catalogue information. Nothing in these terms limits rights that cannot be limited
        under applicable Indian law.
      </p>
      <h2>Changes</h2>
      <p>We may update these terms as the archive evolves. The date above reflects the current version.</p>
    </InfoPage>
  );
}
