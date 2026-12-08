import type { Metadata } from 'next';
import InfoPage from '@/components/InfoPage';
import { buildMetadata } from '@/lib/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'About Veylora',
  description:
    'VEYLORA is an India-only curated fashion archive for men and women, connecting editorial discovery with Amazon.in affiliate listings.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <InfoPage
      eyebrow="About"
      title="The art of everyday style"
      intro="VEYLORA is a curated fashion archive — a quiet place to discover clothing, footwear and accessories for men and women, available on Amazon.in."
    >
      <p>
        The archive began with a simple frustration: discovery on large marketplaces is noisy. VEYLORA exists to make it
        calm. Every piece is selected by the atelier, tagged by mood and category, and linked directly to its live
        Amazon.in listing.
      </p>
      <p>
        We do not hold inventory, set prices or ship orders. We curate. When you choose a piece, you complete your
        purchase securely on Amazon.in, under Amazon&apos;s own returns and service terms.
      </p>
      <h2>What we look for</h2>
      <p>
        Structure over trend. Fabric over logo. Pieces that work in a real wardrobe, across seasons, without shouting.
        The catalogue is deliberately restrained: clothing, footwear, accessories and the aesthetic moods that tie them
        together.
      </p>
      <h2>How the archive works</h2>
      <ul>
        <li>Browse by category for silhouette, or by aesthetic for mood.</li>
        <li>Every product page links to the current Amazon.in listing.</li>
        <li>Prices and availability are shown as a guide and may change on Amazon.in.</li>
        <li>As an Amazon Associate, VEYLORA earns from qualifying purchases.</li>
      </ul>
      <p>
        Questions or a piece you think belongs in the archive? Visit the <a href="/contact">contact page</a>.
      </p>
    </InfoPage>
  );
}
