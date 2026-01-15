import { useQuery } from '@tanstack/react-query';
import { TrendingUp } from 'lucide-react';
import { apiBase } from '@/config';
import { Link } from 'react-router-dom';
import { Skeleton } from './ui/skeleton';

const PopularRoutes = () => {
  // Fetch real routes from admin API
  const { data: routes = [], isLoading, error } = useQuery({
    queryKey: ['popular-routes'],
    queryFn: async () => {
      const res = await fetch(`${apiBase}/routes`);
      if (!res.ok) throw new Error('Failed to fetch routes');
      return res.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });

  // Take first 4 routes for popular section
  const popularRoutes = routes.slice(0, 4);

  // Fallback images for routes
  const getRouteImage = (from: string, to: string) => {
    const imageMap: { [key: string]: string } = {
      'Virac-San Andres': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop',
      'Virac-Bato': 'https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=400&h=300&fit=crop',
      'Virac-Pandan': 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=400&h=300&fit=crop',
      'Virac-Bagamanoc': 'https://images.unsplash.com/photo-1506953823976-52e1fdc0149a?w=400&h=300&fit=crop'
    };
    return imageMap[`${from}-${to}`] || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400&h=300&fit=crop';
  };

  // Enhanced skeleton loader with better structure
  const RouteSkeleton = ({ index }: { index: number }) => (
    <div className="group relative overflow-hidden rounded-2xl animate-pulse" style={{ animationDelay: `${index * 50}ms` }}>
      <div className="aspect-[4/3] bg-gradient-to-br from-muted/80 to-muted/60 rounded-2xl mb-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
      </div>
      <div className="space-y-3">
        <div className="h-4 bg-gradient-to-r from-muted/80 to-muted/60 rounded w-3/4 animate-pulse" />
        <div className="flex justify-between items-end">
          <div className="h-3 bg-gradient-to-r from-muted/80 to-muted/60 rounded w-1/2 animate-pulse" />
          <div className="h-6 bg-gradient-to-r from-muted/80 to-muted/60 rounded w-16 animate-pulse" />
        </div>
      </div>
    </div>
  );

  // Error state component
  const ErrorState = () => (
    <div className="text-center py-12">
      <div className="text-6xl mb-4">🚌</div>
      <h3 className="text-lg font-semibold text-foreground mb-2">Routes Unavailable</h3>
      <p className="text-muted-foreground mb-6">
        We're having trouble loading popular routes right now. Please try again in a moment.
      </p>
      <button 
        onClick={() => window.location.reload()}
        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
      >
        Try Again
      </button>
    </div>
  );

  return (
    <section className="py-16 md:py-24 bg-gradient-to-br from-muted/50 via-background to-muted/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-12">
          <div className="animate-slide-up">
            <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent mb-2">
              Popular Routes
            </h2>
            <p className="text-muted-foreground">Most booked routes this week</p>
          </div>
          <div className="hidden md:flex items-center gap-2 text-primary animate-slide-up" style={{ animationDelay: '200ms' }}>
            <TrendingUp className="w-5 h-5" />
            <span className="font-medium">Trending</span>
          </div>
        </div>

        {error ? (
          <ErrorState />
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, index) => (
              <RouteSkeleton key={index} index={index} />
            ))}
          </div>
        ) : popularRoutes.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🚌</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No Routes Available</h3>
            <p className="text-muted-foreground mb-6">
              No popular routes found. Please check back later or explore all routes.
            </p>
            <Link 
              to="/routes"
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors inline-block"
            >
              View All Routes
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularRoutes.map((route: any, index: number) => (
              <Link
                key={`${route.origin}-${route.destination}`}
                to={`/routes?from=${encodeURIComponent(route.origin)}&to=${encodeURIComponent(route.destination)}`}
                className="group relative overflow-hidden rounded-2xl cursor-pointer animate-slide-up hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="aspect-[4/3] overflow-hidden relative">
                  <img
                    src={getRouteImage(route.origin, route.destination)}
                    alt={`${route.origin} to ${route.destination}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400&h=300&fit=crop';
                    }}
                  />
                  {/* Enhanced overlay with gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-primary-foreground font-semibold text-lg group-hover:text-primary-foreground/90 transition-colors">
                        {route.origin} → {route.destination}
                      </p>
                      <p className="text-xs text-primary-foreground/80 font-medium">
                        {route.duration || '2h 30m'} • {route.schedule || 'Multiple departures'}
                      </p>
                    </div>
                    <div className="px-3 py-1.5 rounded-full bg-primary/90 backdrop-blur-sm shadow-lg border border-primary/20">
                      <span className="text-sm font-bold text-primary-foreground">
                        From ₱{route.price || 80}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default PopularRoutes;
