import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';

const RefundPolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8">Refund Policy</h1>

          <div className="prose prose-lg text-muted-foreground space-y-6">
            <p>Last updated: December 23, 2025</p>

            <h2 className="text-2xl font-semibold text-foreground">1. Introduction</h2>
            <p>At BusGo, we understand that plans can change. This Refund Policy explains our cancellation and refund procedures for bus ticket bookings.</p>

            <h2 className="text-2xl font-semibold text-foreground">2. Cancellation Policy</h2>
            <p>You may cancel your booking according to the following terms:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Cancellations made 24+ hours before departure: Full refund</li>
              <li>Cancellations made 12-24 hours before departure: 50% refund</li>
              <li>Cancellations made less than 12 hours before departure: No refund</li>
            </ul>

            <h2 className="text-2xl font-semibold text-foreground">3. Refund Process</h2>
            <p>Refunds will be processed as follows:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Refunds are processed within 3-5 business days</li>
              <li>Refunds are issued to the original payment method</li>
              <li>A processing fee may apply to certain refunds</li>
            </ul>

            <h2 className="text-2xl font-semibold text-foreground">4. Non-Refundable Tickets</h2>
            <p>Some tickets may be non-refundable, including:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Promotional or discounted tickets</li>
              <li>Last-minute bookings</li>
              <li>Special event tickets</li>
            </ul>

            <h2 className="text-2xl font-semibold text-foreground">5. How to Request a Refund</h2>
            <p>To request a refund:</p>
            <ol className="list-decimal pl-6 space-y-2">
              <li>Go to your booking in "My Tickets"</li>
              <li>Click "Cancel Booking"</li>
              <li>Follow the cancellation process</li>
              <li>Contact support if you need assistance</li>
            </ol>

            <h2 className="text-2xl font-semibold text-foreground">6. Refund Exceptions</h2>
            <p>Refunds may not be available in the following situations:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>No-shows (failure to cancel before departure)</li>
              <li>Tickets already used for travel</li>
              <li>Fraudulent bookings</li>
            </ul>

            <h2 className="text-2xl font-semibold text-foreground">7. Contact Us</h2>
            <p>If you have any questions about our refund policy, please contact our customer support team at support@busgo.ph or call us at +63 917 123 4567.</p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default RefundPolicy;
