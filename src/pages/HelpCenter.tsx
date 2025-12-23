import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Mail, Phone, MessageCircle } from 'lucide-react';

const HelpCenter = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8">Help Center</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Contact Methods */}
            <div className="bg-card rounded-xl p-6 border">
              <h2 className="text-xl font-semibold mb-4">Contact Us</h2>
              <p className="text-muted-foreground mb-6">We're here to help! Choose your preferred contact method:</p>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">Email Support</p>
                    <a href="mailto:support@busgo.ph" className="text-primary hover:underline">support@busgo.ph</a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">Phone Support</p>
                    <a href="tel:+639171234567" className="text-primary hover:underline">+63 917 123 4567</a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MessageCircle className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">Live Chat</p>
                    <p className="text-primary">Available 8AM - 8PM</p>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQ */}
            <div className="bg-card rounded-xl p-6 border">
              <h2 className="text-xl font-semibold mb-4">Frequently Asked Questions</h2>

              <div className="space-y-4">
                <div className="border-b border-border pb-3">
                  <h3 className="font-medium">How do I book a ticket?</h3>
                  <p className="text-sm text-muted-foreground mt-1">Use our route search form, select your preferred bus and time, then complete the booking process.</p>
                </div>

                <div className="border-b border-border pb-3">
                  <h3 className="font-medium">Can I cancel my booking?</h3>
                  <p className="text-sm text-muted-foreground mt-1">Yes, you can cancel bookings through your account. See our <a href="/refund-policy" className="text-primary hover:underline">Refund Policy</a> for details.</p>
                </div>

                <div className="border-b border-border pb-3">
                  <h3 className="font-medium">What payment methods do you accept?</h3>
                  <p className="text-sm text-muted-foreground mt-1">We accept credit cards, debit cards, GCash, and other local payment methods.</p>
                </div>

                <div className="border-b border-border pb-3">
                  <h3 className="font-medium">How do I get my ticket?</h3>
                  <p className="text-sm text-muted-foreground mt-1">After booking, you'll receive an e-ticket via email that you can show on your phone.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Support Form */}
          <div className="bg-card rounded-xl p-6 border">
            <h2 className="text-xl font-semibold mb-4">Submit a Support Request</h2>
            <form className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <input type="text" className="w-full px-3 py-2 border border-input rounded-md bg-background" placeholder="Your name" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input type="email" className="w-full px-3 py-2 border border-input rounded-md bg-background" placeholder="Your email" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Subject</label>
                <input type="text" className="w-full px-3 py-2 border border-input rounded-md bg-background" placeholder="Brief description" />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Message</label>
                <textarea rows={5} className="w-full px-3 py-2 border border-input rounded-md bg-background" placeholder="Describe your issue..." />
              </div>

              <div className="flex justify-end">
                <Button type="submit">Submit Request</Button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default HelpCenter;
