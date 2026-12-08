import type { Metadata } from 'next';
import InfoPage from '@/components/InfoPage';
import { buildMetadata } from '@/lib/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Affiliate Disclosure',
  description: 'VEYLORA participates in the Amazon Associates programme. Here is exactly what that means.',
  path: '/affiliate-disclosure',
});

export default function AffiliateDisclosurePage() {
  return (
    <InfoPage
      eyebrow="Transparency"
      title="Affiliate disclosure"
      intro="As an Amazon Associate, VEYLORA earns from qualifying purchases."
    >
      <p>
        VEYLORA is a participant in the Amazon Associates programme, an affiliate advertising programme designed to
        provide a means for sites to earn advertising fees by advertising and linking to Amazon.in.
      </p>
      <h2>What this means for you</h2>
      <ul>
        <li>When you click a product link and complete a qualifying purchase on Amazon.in, VEYLORA may earn a commission.</li>
        <li>The price you pay on Amazon.in is not increased by this commission.</li>
        <li>Editorial selection is independent of commission rates. We recommend pieces because they belong in the archive.</li>
      </ul>
      <h2>Pricing and availability</h2>
      <p>
        Prices and availability displayed on VEYLORA are accurate as of the date and time shown and are subject to
        change. The information on Amazon.in at the time of purchase applies.
      </p>
      <h2>No direct sales</h2>
      <p>
        VEYLORA does not sell products directly. All transactions, delivery, returns and warranty support are handled by
        Amazon.in and the relevant seller.
      </p>
    </InfoPage>
  );
}
