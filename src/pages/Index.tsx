import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import RouteSearchForm from '@/components/RouteSearchForm';
import FeaturesSection from '@/components/FeaturesSection';
import PopularRoutes from '@/components/PopularRoutes';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Bus, ArrowRight, Star } from 'lucide-react';
import { apiBase } from '@/config';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const { toast } = useToast();
  const navigate = useNavigate();

  // Fetch real statistics from API
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['stats'],
    queryFn: async () => {
      const res = await fetch(`${apiBase}/settings/stats`);
      if (!res.ok) throw new Error('Failed to fetch statistics');
      return res.json();
    }
  });

  useEffect(() => {
    if (error) {
      toast({ title: 'Error', description: 'Failed to load statistics. Using default values.' });
    }
  }, [error, toast]);

  // Format numbers with K+ for large values
  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return `${Math.floor(num / 1000)}K+`;
    }
    return num.toString();
  };

  const handleBookTrip = () => {
    navigate('/routes');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden gradient-hero">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden -z-10">
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-primary/10 blur-3xl animate-float" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-accent/10 blur-3xl animate-float animation-delay-200" />
          </div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center mb-12">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-slide-up">
              <Star className="w-4 h-4 fill-primary" />
              Serving Catanduanes Island
            </div>
            
            {/* Headline */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-foreground mb-6 animate-slide-up animation-delay-100">
              Travel Around
              <br />
              <span className="text-gradient">Catanduanes with BusGo</span>
            </h1>
            
            {/* Subheadline */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 animate-slide-up animation-delay-200">
              Book your bus tickets across Catanduanes in seconds. Travel from Virac to San Andres, Bato, Pandan, and more destinations around the island.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 animate-slide-up animation-delay-300">
              <Button variant="hero" size="lg" onClick={handleBookTrip}>
                <Bus className="w-5 h-5" />
                Book Your Trip
              </Button>
              <Button variant="hero-outline" size="lg" onClick={() => navigate('/about')}>
                Learn More
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Search Form */}
          <div className="max-w-4xl mx-auto animate-slide-up animation-delay-400">
            <RouteSearchForm />
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 md:gap-8 max-w-2xl mx-auto mt-12 animate-slide-up animation-delay-400">
            <div className="text-center">
              <p className="text-2xl md:text-4xl font-bold text-foreground">
                {stats ? `${stats.routes}+` : '15+'}
              </p>
              <p className="text-sm md:text-base text-muted-foreground">Routes</p>
            </div>
            <div className="text-center">
              <p className="text-2xl md:text-4xl font-bold text-foreground">
                {stats ? formatNumber(stats.happyTravelers) : '10K+'}
              </p>
              <p className="text-sm md:text-base text-muted-foreground">Happy Travelers</p>
            </div>
            <div className="text-center">
              <p className="text-2xl md:text-4xl font-bold text-foreground">
                {stats ? stats.rating.toFixed(1) : '4.8'}
              </p>
              <p className="text-sm md:text-base text-muted-foreground">Rating</p>
            </div>
          </div>
        </div>
      </section>


      <FeaturesSection />
      <PopularRoutes />
      <Footer />
    </div>
  );
};

export default Index;
