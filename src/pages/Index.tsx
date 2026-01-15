import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import RouteSearchForm from '@/components/RouteSearchForm';
import FeaturesSection from '@/components/FeaturesSection';
import PopularRoutes from '@/components/PopularRoutes';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Bus, ArrowRight, Star, MapPin, Calendar, Users } from 'lucide-react';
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
        {/* Enhanced background decoration with floating animations */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden -z-10">
            {/* Floating shapes with enhanced animations */}
            <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-primary/10 blur-3xl animate-float-slow" />
            <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-accent/10 blur-3xl animate-float-slow animation-delay-400" />
            <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-primary/5 blur-2xl animate-float animation-delay-100" />
            <div className="absolute top-3/4 right-1/4 w-48 h-48 rounded-full bg-accent/5 blur-2xl animate-float animation-delay-300" />
          </div>
          
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-5xl mx-auto text-center mb-12">
            {/* Enhanced Badge with micro-animation */}
            <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 animate-slide-up hover:scale-105 transition-transform duration-300 shadow-lg">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              <Star className="w-5 h-5 fill-primary" />
              <span className="font-semibold">Serving Catanduanes Island</span>
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse animation-delay-200" />
            </div>
            
            {/* Enhanced Headline with gradient text and animation */}
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold mb-8 animate-slide-up animation-delay-100">
              <span className="block text-foreground">Travel Around</span>
              <span className="bg-gradient-to-r from-primary via-foreground to-accent bg-clip-text text-transparent animate-gradient">
                Catanduanes with BusGo
              </span>
            </h1>
            
            {/* Enhanced Subheadline with staggered animation */}
            <div className="max-w-3xl mx-auto mb-12 space-y-4">
              <p className="text-lg md:text-xl text-muted-foreground animate-slide-up animation-delay-200">
                Book your bus tickets across Catanduanes in seconds.
              </p>
              <p className="text-lg md:text-xl text-muted-foreground animate-slide-up animation-delay-300">
                Travel from Virac to San Andres, Bato, Pandan, and more destinations around the island.
              </p>
            </div>

            {/* Enhanced CTA Buttons with hover effects */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-16 animate-slide-up animation-delay-400">
              <Button 
                variant="hero" 
                size="lg" 
                onClick={handleBookTrip}
                className="group hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
              >
                <Bus className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" />
                <span className="text-lg font-semibold">Book Your Trip</span>
                <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
              <Button 
                variant="hero-outline" 
                size="lg" 
                onClick={() => navigate('/about')}
                className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <span className="text-lg font-semibold">Learn More</span>
                <ArrowRight className="w-6 h-6 ml-3 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>

          {/* Enhanced Search Form with floating animation */}
          <div className="max-w-5xl mx-auto animate-slide-up animation-delay-500">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-accent/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-1000 animate-pulse-slow" />
              <RouteSearchForm />
            </div>
          </div>

          {/* Enhanced Stats Section with interactive elements */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-3xl mx-auto mt-16">
            {[
              { label: 'Routes', value: stats ? `${stats.routes}+` : '15+', icon: MapPin, delay: '600ms' },
              { label: 'Happy Travelers', value: stats ? formatNumber(stats.happyTravelers) : '10K+', icon: Users, delay: '700ms' },
              { label: 'Rating', value: stats ? stats.rating.toFixed(1) : '4.8', icon: Star, delay: '800ms' }
            ].map((stat, index) => (
              <div 
                key={stat.label}
                className="text-center group cursor-pointer"
                style={{ animationDelay: stat.delay }}
              >
                <div className="relative inline-block">
                  <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-accent/20 rounded-full blur opacity-0 group-hover:opacity-75 transition-opacity duration-500" />
                  <div className="relative bg-card rounded-xl p-6 border border-border group-hover:border-primary/50 transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1">
                    <stat.icon className="w-8 h-8 text-primary mx-auto mb-4 group-hover:scale-110 transition-transform" />
                    <p className="text-3xl md:text-5xl font-bold text-foreground group-hover:text-primary transition-colors">
                      {stat.value}
                    </p>
                    <p className="text-sm md:text-base text-muted-foreground mt-2 font-medium">
                      {stat.label}
                    </p>
                  </div>
                </div>
              </div>
            ))}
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
