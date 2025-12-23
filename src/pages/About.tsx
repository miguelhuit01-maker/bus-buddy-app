import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Bus, Users, MapPin, Star } from 'lucide-react';

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <section className="text-center mb-16">
            <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-6">About BusGo</h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              BusGo is your trusted partner for comfortable and affordable bus travel across Catanduanes Island. We connect travelers with reliable bus services to explore the beautiful destinations of Catanduanes.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg">Book Your Trip</Button>
              <Button variant="outline" size="lg">Contact Us</Button>
            </div>
          </section>

          {/* Our Story */}
          <section className="mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8">Our Story</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div>
                <p className="text-muted-foreground mb-4">
                  Founded in 2023, BusGo was created to revolutionize bus travel in Catanduanes. We saw an opportunity to make bus ticket booking more convenient, transparent, and accessible for both locals and tourists.
                </p>
                <p className="text-muted-foreground">
                  Our platform connects travelers with various bus operators across the island, providing real-time availability, competitive pricing, and a seamless booking experience.
                </p>
              </div>
              <div className="bg-card rounded-xl p-6 border">
                <img src="/placeholder.svg" alt="BusGo team" className="w-full h-48 object-cover rounded-lg" />
                <p className="text-center text-sm text-muted-foreground mt-2">Our team serving Catanduanes since 2023</p>
              </div>
            </div>
          </section>

          {/* Our Mission */}
          <section className="mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8">Our Mission</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-card rounded-xl p-6 border text-center">
                <Bus className="w-8 h-8 mx-auto mb-4 text-primary" />
                <h3 className="font-semibold mb-2">Connect Catanduanes</h3>
                <p className="text-muted-foreground text-sm">Provide reliable transportation across all major destinations in Catanduanes.</p>
              </div>
              <div className="bg-card rounded-xl p-6 border text-center">
                <Users className="w-8 h-8 mx-auto mb-4 text-primary" />
                <h3 className="font-semibold mb-2">Customer First</h3>
                <p className="text-muted-foreground text-sm">Deliver exceptional service with a focus on customer satisfaction.</p>
              </div>
              <div className="bg-card rounded-xl p-6 border text-center">
                <Star className="w-8 h-8 mx-auto mb-4 text-primary" />
                <h3 className="font-semibold mb-2">Innovate Travel</h3>
                <p className="text-muted-foreground text-sm">Use technology to make bus travel more convenient and enjoyable.</p>
              </div>
            </div>
          </section>

          {/* Destinations */}
          <section className="mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8">Popular Destinations</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-card rounded-xl p-6 border">
                <MapPin className="w-6 h-6 mb-2 text-primary" />
                <h3 className="font-semibold mb-2">Virac to San Andres</h3>
                <p className="text-muted-foreground text-sm">Scenic coastal route with beautiful ocean views.</p>
              </div>
              <div className="bg-card rounded-xl p-6 border">
                <MapPin className="w-6 h-6 mb-2 text-primary" />
                <h3 className="font-semibold mb-2">Virac to Bato</h3>
                <p className="text-muted-foreground text-sm">Convenient route to Bato's beaches and resorts.</p>
              </div>
              <div className="bg-card rounded-xl p-6 border">
                <MapPin className="w-6 h-6 mb-2 text-primary" />
                <h3 className="font-semibold mb-2">Virac to Pandan</h3>
                <p className="text-muted-foreground text-sm">Journey to Pandan's surf spots and natural attractions.</p>
              </div>
            </div>
          </section>

          {/* Why Choose Us */}
          <section className="mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8">Why Choose BusGo?</h2>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Bus className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Wide Network</h3>
                  <p className="text-muted-foreground text-sm">Access to multiple bus operators and routes across Catanduanes.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Star className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Easy Booking</h3>
                  <p className="text-muted-foreground text-sm">Simple, fast, and secure online booking process.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Users className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">24/7 Support</h3>
                  <p className="text-muted-foreground text-sm">Dedicated customer support for all your travel needs.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <section className="text-center bg-card rounded-xl p-12 border">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">Ready to Explore Catanduanes?</h2>
            <p className="text-muted-foreground mb-6">Book your bus tickets now and start your adventure!</p>
            <Button size="lg">Book Your Trip Now</Button>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default About;
