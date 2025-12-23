import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8">Privacy Policy</h1>

          <div className="prose prose-lg text-muted-foreground space-y-6">
            <p>Last updated: December 23, 2025</p>

            <h2 className="text-2xl font-semibold text-foreground">1. Introduction</h2>
            <p>At BusGo, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our bus ticket booking platform.</p>

            <h2 className="text-2xl font-semibold text-foreground">2. Information We Collect</h2>
            <p>We may collect the following types of information:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Personal information (name, email, phone number)</li>
              <li>Booking information (travel dates, routes, payment details)</li>
              <li>Technical information (IP address, browser type, device information)</li>
              <li>Usage data (pages visited, features used)</li>
            </ul>

            <h2 className="text-2xl font-semibold text-foreground">3. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Process and manage your bookings</li>
              <li>Provide customer support</li>
              <li>Improve our services and platform</li>
              <li>Send you important updates and notifications</li>
              <li>Prevent fraud and enhance security</li>
            </ul>

            <h2 className="text-2xl font-semibold text-foreground">4. How We Share Your Information</h2>
            <p>We may share your information with:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Bus operators to fulfill your bookings</li>
              <li>Payment processors to handle transactions</li>
              <li>Service providers who help us operate our platform</li>
              <li>Law enforcement when required by law</li>
            </ul>

            <h2 className="text-2xl font-semibold text-foreground">5. Cookies and Tracking Technologies</h2>
            <p>We use cookies and similar technologies to enhance your experience. For more details, please see our <a href="/cookie-policy" className="text-primary hover:underline">Cookie Policy</a>.</p>

            <h2 className="text-2xl font-semibold text-foreground">6. Data Security</h2>
            <p>We implement appropriate security measures to protect your personal information from unauthorized access, alteration, disclosure, or destruction.</p>

            <h2 className="text-2xl font-semibold text-foreground">7. Your Rights</h2>
            <p>You have the right to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Access your personal information</li>
              <li>Request correction of inaccurate data</li>
              <li>Request deletion of your data</li>
              <li>Opt-out of marketing communications</li>
            </ul>

            <h2 className="text-2xl font-semibold text-foreground">8. Children's Privacy</h2>
            <p>Our services are not directed to children under the age of 13. We do not knowingly collect personal information from children.</p>

            <h2 className="text-2xl font-semibold text-foreground">9. Changes to This Policy</h2>
            <p>We may update this Privacy Policy from time to time. We will notify you of any significant changes by posting the new policy on our platform.</p>

            <h2 className="text-2xl font-semibold text-foreground">10. Contact Us</h2>
            <p>If you have any questions about this Privacy Policy, please contact us at privacy@busgo.ph.</p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
