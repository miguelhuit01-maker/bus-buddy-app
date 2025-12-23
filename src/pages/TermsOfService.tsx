import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8">Terms of Service</h1>

          <div className="prose prose-lg text-muted-foreground space-y-6">
            <p>Last updated: December 23, 2025</p>

            <h2 className="text-2xl font-semibold text-foreground">1. Introduction</h2>
            <p>Welcome to BusGo! These Terms of Service ("Terms") govern your use of our bus ticket booking platform and services. By accessing or using our services, you agree to be bound by these Terms.</p>

            <h2 className="text-2xl font-semibold text-foreground">2. Services</h2>
            <p>BusGo provides an online platform for booking bus tickets across Catanduanes. Our services include:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Searching and booking bus tickets</li>
              <li>Viewing bus schedules and routes</li>
              <li>Managing your bookings and tickets</li>
              <li>Customer support services</li>
            </ul>

            <h2 className="text-2xl font-semibold text-foreground">3. User Responsibilities</h2>
            <p>By using our services, you agree to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Provide accurate and complete information</li>
              <li>Use the services only for lawful purposes</li>
              <li>Not interfere with or disrupt our services</li>
              <li>Comply with all applicable laws and regulations</li>
            </ul>

            <h2 className="text-2xl font-semibold text-foreground">4. Booking and Payments</h2>
            <p>All bookings are subject to availability. Payment must be completed at the time of booking. We accept various payment methods as displayed on our platform.</p>

            <h2 className="text-2xl font-semibold text-foreground">5. Cancellation and Refunds</h2>
            <p>Please refer to our <a href="/refund-policy" className="text-primary hover:underline">Refund Policy</a> for detailed information about cancellations and refunds.</p>

            <h2 className="text-2xl font-semibold text-foreground">6. Limitation of Liability</h2>
            <p>BusGo is not liable for any delays, cancellations, or issues related to bus operations, which are the responsibility of the bus operators.</p>

            <h2 className="text-2xl font-semibold text-foreground">7. Changes to Terms</h2>
            <p>We may update these Terms from time to time. We will notify you of any significant changes by posting the new Terms on our platform.</p>

            <h2 className="text-2xl font-semibold text-foreground">8. Contact Us</h2>
            <p>If you have any questions about these Terms, please contact us at support@busgo.ph.</p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default TermsOfService;
