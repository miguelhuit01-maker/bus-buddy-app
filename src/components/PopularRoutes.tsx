import { useQuery } from '@tanstack/react-query';
import { TrendingUp } from 'lucide-react';
import { apiBase } from '@/config';
import { Link } from 'react-router-dom';

const PopularRoutes = () => {
  // Fetch real routes from admin API
  const { data: routes = [], isLoading } = useQuery({
    queryKey: ['popular-routes'],
    queryFn: async () => {
      const res = await fetch(`${apiBase}/routes`);
      if (!res.ok) throw new Error('Failed to fetch routes');
      return res.json();
    }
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

  return (
    <section className="py-16 md:py-24 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Popular Routes
            </h2>
            <p className="text-muted-foreground">Most booked routes this week</p>
          </div>
          <div className="hidden md:flex items-center gap-2 text-primary">
            <TrendingUp className="w-5 h-5" />
            <span className="font-medium">Trending</span>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[4/3] bg-muted rounded-2xl mb-4"></div>
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularRoutes.map((route: any, index: number) => (
              <Link
                key={`${route.origin}-${route.destination}`}
                to={`/routes?from=${encodeURIComponent(route.origin)}&to=${encodeURIComponent(route.destination)}`}
                className="group relative overflow-hidden rounded-2xl cursor-pointer animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={getRouteImage(route.origin, route.destination)}
                    alt={`${route.origin} to ${route.destination}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-primary-foreground font-semibold">
                        {route.origin} → {route.destination}
                      </p>
                    </div>
                    <div className="px-3 py-1 rounded-full bg-primary/90 backdrop-blur-sm">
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
