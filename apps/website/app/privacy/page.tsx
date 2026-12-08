import type { Metadata } from 'next';
import InfoPage from '@/components/InfoPage';
import { buildMetadata } from '@/lib/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Privacy Policy',
  description: 'How VEYLORA handles data, cookies and affiliate links.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <InfoPage eyebrow="Legal" title="Privacy policy" intro="Last updated: December 2026.">
      <p>
        This policy describes the limited data VEYLORA collects when you browse the archive. It is written to be read,
        not to hide behind.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>Aggregate, anonymised analytics about page views and performance.</li>
        <li>The email address you submit if you choose to join the newsletter.</li>
        <li>Standard server logs (IP address, user agent) retained for security and abuse prevention.</li>
      </ul>
      <h2>Cookies</h2>
      <p>
        The public archive uses essential cookies for security and, where enabled, privacy-respecting analytics. The
        curator admin panel uses a strictly necessary HttpOnly session cookie and a CSRF cookie; these are never used
        for advertising.
      </p>
      <h2>Affiliate links</h2>
      <p>
        Outbound product links point to Amazon.in and may include an affiliate tag. Amazon and its partners may set
        their own cookies when you visit. Their privacy policy applies on Amazon.in.
      </p>
      <h2>Your choices</h2>
      <p>
        You can unsubscribe from the newsletter at any time using the link in any email, or by contacting us. To request
        deletion of a newsletter subscription, use the <a href="/contact">contact page</a>.
      </p>
      <h2>Contact</h2>
      <p>Privacy questions can be sent via the <a href="/contact">contact page</a>.</p>
    </InfoPage>
  );
}
