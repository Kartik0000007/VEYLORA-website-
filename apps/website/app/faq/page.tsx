import type { Metadata } from 'next';
import InfoPage from '@/components/InfoPage';
import { buildMetadata } from '@/lib/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'FAQ & Assistance',
  description: 'Frequently asked questions about shopping the VEYLORA archive and Amazon.in affiliate links.',
  path: '/faq',
});

export default function FaqPage() {
  return (
    <InfoPage eyebrow="Assistance" title="FAQ &amp; assistance">
      <h2>Does VEYLORA sell products directly?</h2>
      <p>
        No. VEYLORA is a curated discovery archive. Every purchase is completed on Amazon.in. VEYLORA does not process
        payments, hold stock, or handle shipping and returns.
      </p>
      <h2>Are the prices shown final?</h2>
      <p>
        Prices and availability are shown as a guide and can change on Amazon.in at any time. The price displayed on
        Amazon.in at the moment of purchase is the price that applies.
      </p>
      <h2>How does VEYLORA make money?</h2>
      <p>
        VEYLORA participates in the Amazon Associates programme and may earn a commission from qualifying purchases.
        This does not change the price you pay. See our <a href="/affiliate-disclosure">affiliate disclosure</a>.
      </p>
      <h2>Can I return an item?</h2>
      <p>
        Returns, exchanges and warranty claims are governed by Amazon.in and the seller&apos;s policy. Please use your
        Amazon.in order page for any after-sales support.
      </p>
      <h2>How do I suggest a product?</h2>
      <p>
        We welcome suggestions. Use the <a href="/contact">contact page</a> and include a link to the Amazon.in listing.
      </p>
    </InfoPage>
  );
}
