import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';

const CookiePolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8">Cookie Policy</h1>

          <div className="prose prose-lg text-muted-foreground space-y-6">
            <p>Last updated: December 23, 2025</p>

            <h2 className="text-2xl font-semibold text-foreground">1. Introduction</h2>
            <p>This Cookie Policy explains how BusGo uses cookies and similar technologies to recognize you when you visit our website. It explains what these technologies are and why we use them.</p>

            <h2 className="text-2xl font-semibold text-foreground">2. What are Cookies?</h2>
            <p>Cookies are small text files that are stored on your browser or device by websites, apps, online media, and advertisements. They help make your experience more efficient and personalized.</p>

            <h2 className="text-2xl font-semibold text-foreground">3. Types of Cookies We Use</h2>
            <p>We use the following types of cookies:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Essential Cookies:</strong> Necessary for our website to function properly</li>
              <li><strong>Performance Cookies:</strong> Help us understand how visitors interact with our website</li>
              <li><strong>Functionality Cookies:</strong> Remember your preferences and settings</li>
              <li><strong>Targeting Cookies:</strong> Used for advertising and marketing purposes</li>
            </ul>

            <h2 className="text-2xl font-semibold text-foreground">4. How We Use Cookies</h2>
            <p>We use cookies for various purposes:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Authentication and security</li>
              <li>Preferences and settings</li>
              <li>Analytics and performance</li>
              <li>Advertising and marketing</li>
            </ul>

            <h2 className="text-2xl font-semibold text-foreground">5. Your Cookie Choices</h2>
            <p>You have several options to manage cookies:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Browser settings to accept, reject, or delete cookies</li>
              <li>Opt-out of targeted advertising</li>
              <li>Use browser extensions to block cookies</li>
            </ul>

            <h2 className="text-2xl font-semibold text-foreground">6. Changes to This Policy</h2>
            <p>We may update this Cookie Policy from time to time. We will notify you of any significant changes by posting the new policy on our platform.</p>

            <h2 className="text-2xl font-semibold text-foreground">7. Contact Us</h2>
            <p>If you have any questions about our use of cookies, please contact us at privacy@busgo.ph.</p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CookiePolicy;
