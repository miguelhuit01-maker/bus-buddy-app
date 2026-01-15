import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import RouteSearchForm from '@/components/RouteSearchForm';
import BusCard from '@/components/BusCard';
import { RouteMap } from '@/components/RouteMap';
import { Filter, SortAsc, RefreshCw, MapPin, Clock, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiBase } from '@/config';
import { useAuth } from '@/contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

interface Bus {
  id: number;
  number: string;
  name: string;
  capacity: number;
  availableSeats: number;
  totalBookedSeats: number;
  routes?: any[];
}

// Enhanced skeleton loader for bus cards
const BusCardSkeleton = ({ index }: { index: number }) => (
  <div className="bg-card rounded-xl border border-border shadow-sm animate-pulse" style={{ animationDelay: `${index * 100}ms` }}>
    <div className="p-4 md:p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Operator & Bus Type */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-muted/80 to-muted/60 animate-pulse" />
          <div className="space-y-2">
            <div className="h-4 bg-gradient-to-r from-muted/80 to-muted/60 rounded w-20 animate-pulse" />
            <div className="h-3 bg-gradient-to-r from-muted/80 to-muted/60 rounded w-16 animate-pulse" />
          </div>
        </div>

        {/* Time & Route */}
        <div className="flex items-center gap-4 md:gap-8">
          <div className="text-center space-y-1">
            <div className="h-6 bg-gradient-to-r from-muted/80 to-muted/60 rounded w-12 animate-pulse" />
            <div className="h-3 bg-gradient-to-r from-muted/80 to-muted/60 rounded w-16 animate-pulse" />
          </div>
          
          <div className="flex flex-col items-center gap-1">
            <div className="h-2 bg-gradient-to-r from-muted/80 to-muted/60 rounded w-16 animate-pulse" />
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-gradient-to-r from-muted/80 to-muted/60 animate-pulse" />
              <div className="w-16 md:w-24 h-0.5 bg-gradient-to-r from-muted/80 to-muted/60 animate-pulse" />
              <div className="w-2 h-2 rounded-full bg-gradient-to-r from-muted/80 to-muted/60 animate-pulse" />
            </div>
            <div className="h-2 bg-gradient-to-r from-muted/80 to-muted/60 rounded w-12 animate-pulse" />
          </div>

          <div className="text-center space-y-1">
            <div className="h-6 bg-gradient-to-r from-muted/80 to-muted/60 rounded w-12 animate-pulse" />
            <div className="h-3 bg-gradient-to-r from-muted/80 to-muted/60 rounded w-16 animate-pulse" />
          </div>
        </div>

        {/* Amenities */}
        <div className="flex items-center gap-2">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="w-8 h-8 rounded-lg bg-gradient-to-r from-muted/80 to-muted/60 animate-pulse" />
          ))}
        </div>

        {/* Price & Seats */}
        <div className="flex items-center justify-between md:flex-col md:items-end gap-2">
          <div className="text-right space-y-2">
            <div className="h-6 bg-gradient-to-r from-muted/80 to-muted/60 rounded w-16 animate-pulse" />
            <div className="h-3 bg-gradient-to-r from-muted/80 to-muted/60 rounded w-24 animate-pulse" />
            <div className="w-24 h-2 bg-gradient-to-r from-muted/80 to-muted/60 rounded animate-pulse" />
          </div>
          <div className="h-10 bg-gradient-to-r from-muted/80 to-muted/60 rounded w-24 animate-pulse" />
        </div>
      </div>
    </div>
  </div>
);

const RoutesPage = () => {
  const { toast } = useToast();
  const { token } = useAuth();
  const [urlParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [searchParams, setSearchParams] = useState({
    from: urlParams.get('from') || 'Virac',
    to: urlParams.get('to') || 'San Andres',
    date: urlParams.get('date') || new Date().toISOString().split('T')[0]
  });
  const [sortBy, setSortBy] = useState<'price' | 'time' | 'availability'>('time');
  const [filters, setFilters] = useState({
    ac: true,
    minPrice: 0,
    maxPrice: 500
  });

  // Fetch real buses from API
  const { data: buses = [], isLoading, error, refetch } = useQuery<Bus[]>({
    queryKey: ['buses', searchParams],
    queryFn: async () => {
      const res = await fetch(`${apiBase}/buses`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) throw new Error('Failed to fetch buses');
      return res.json();
    }
  });

  useEffect(() => {
    if (error) {
      toast({ title: 'Error', description: 'Failed to load buses. Please try again.' });
    }
  }, [error, toast]);

  // Fetch real routes from API
  const { data: routes = [], isLoading: routesLoading, error: routesError } = useQuery({
    queryKey: ['routes'],
    queryFn: async () => {
      const res = await fetch(`${apiBase}/routes`);
      if (!res.ok) throw new Error('Failed to fetch routes');
      return res.json();
    }
  });

  // Filter and sort routes based on search params and user preferences
  const filteredRoutes = routes
    .filter(route =>
      route.origin.toLowerCase() === searchParams.from.toLowerCase() &&
      route.destination.toLowerCase() === searchParams.to.toLowerCase()
    )
    .filter(route => (route.price || 0) >= filters.minPrice && (route.price || 0) <= filters.maxPrice)
    .sort((a: any, b: any) => {
      switch (sortBy) {
        case 'price':
          return (a.price || 0) - (b.price || 0);
        case 'time':
          // Sort by duration if available, otherwise by origin
          return (a.duration || '').localeCompare(b.duration || '');
        case 'availability':
          // Sort by availability using real bus data
          const aAvailability = buses.reduce((sum, bus) => sum + bus.availableSeats, 0);
          const bAvailability = buses.reduce((sum, bus) => sum + bus.availableSeats, 0);
          return bAvailability - aAvailability;
        default:
          return 0;
      }
    });

  const handleSearch = (params: { from: string; to: string; date: string }) => {
    setSearchParams(params);
  };

  const calculateArrivalTime = (departure: string, duration: string): string => {
    // Handle different duration formats from admin
    // Examples: "2h 30m", "3 Hours", "2:30", "2.5", etc.
    let durationHours = 2; // Default fallback

    try {
      // Parse departure time - handle both "07:00" and "7:00" formats
      let hours = 0, minutes = 0;
      if (departure.includes(':')) {
        const timeParts = departure.split(':');
        hours = parseInt(timeParts[0]) || 0;
        minutes = timeParts[1] ? parseInt(timeParts[1]) : 0;
      } else {
        // Handle simple hour format like "7" or "7am"
        hours = parseInt(departure) || 0;
        minutes = 0;
      }

      // Parse duration - handle various formats
      if (duration) {
        // Format: "2h 30m" or "2h30m"
        const hoursMatch = duration.match(/(\d+)h/i);
        const minutesMatch = duration.match(/(\d+)m/i);

        if (hoursMatch && minutesMatch) {
          durationHours = parseInt(hoursMatch[1]) + (parseInt(minutesMatch[1]) / 60);
        }
        // Format: "3 Hours" or "2.5 Hours"
        else if (duration.includes('Hours') || duration.includes('Hour')) {
          const num = parseFloat(duration);
          if (!isNaN(num)) durationHours = num;
        }
        // Format: "45 minutes" or "90 minutes"
        else if (duration.includes('minutes') || duration.includes('minute')) {
          const minutes = parseInt(duration) || 0;
          durationHours = minutes / 60;
        }
        // Format: "2:30" (hours:minutes)
        else if (duration.includes(':')) {
          const [h, m] = duration.split(':').map(Number);
          durationHours = h + (m / 60);
        }
        // Format: "2.5" (decimal hours)
        else {
          const num = parseFloat(duration);
          if (!isNaN(num)) durationHours = num;
        }
      }

      // Calculate arrival time
      const arrivalHours = hours + durationHours;
      const formattedHours = Math.floor(arrivalHours) % 12 || 12;
      const arrivalMinutes = minutes + Math.round((durationHours % 1) * 60);
      const formattedMinutes = arrivalMinutes % 60;
      const period = Math.floor(arrivalHours) >= 12 ? 'PM' : 'AM';

      // Handle minute overflow (e.g., 7:00 + 45 minutes = 7:45, not 8:45)
      const finalHours = formattedHours + Math.floor(arrivalMinutes / 60);
      const finalMinutes = arrivalMinutes % 60;

      return `${finalHours % 12 || 12}:${finalMinutes.toString().padStart(2, '0')} ${period}`;
    } catch (error) {
      // Fallback if parsing fails
      return '—';
    }
  };

  const handleRefresh = () => {
    refetch();
    toast({ title: 'Updated', description: 'Bus availability refreshed' });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Search Form */}
          <div className="max-w-4xl mx-auto mb-12">
            <RouteSearchForm onSearch={handleSearch} />
          </div>

          {/* Route Map Section */}
          <div className="mb-8">
            <RouteMap 
              origin={searchParams.from} 
              destination={searchParams.to}
              onDistanceCalculated={(distance) => {
                // Optional: You can use this callback to update state or show additional info
                console.log(`Distance calculated: ${distance.toFixed(2)} km`);
              }}
            />
          </div>

          {/* Results Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Available Buses</h1>
              <p className="text-muted-foreground">{filteredRoutes.length} routes found for {searchParams.from} → {searchParams.to}</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => setFilters({...filters, ac: !filters.ac})}>
                <Filter className="w-4 h-4" />
                {filters.ac ? 'Hide AC' : 'Show AC'}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setSortBy(sortBy === 'price' ? 'time' : sortBy === 'time' ? 'availability' : 'price')}>
                <SortAsc className="w-4 h-4" />
                Sort by {sortBy}
              </Button>
              <Button variant="outline" size="sm" onClick={handleRefresh}>
                <RefreshCw className="w-4 h-4" />
                Refresh
              </Button>
            </div>
          </div>

          {/* Bus List */}
          <div className="space-y-4">
            {routesLoading ? (
              // Loading state with skeleton loaders
              <div className="space-y-4">
                {[...Array(3)].map((_, index) => (
                  <BusCardSkeleton key={index} index={index} />
                ))}
              </div>
            ) : routesError ? (
              // Error state
              <div className="text-center py-12 bg-card rounded-xl border border-border">
                <div className="text-6xl mb-4">🚌</div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Unable to Load Routes</h3>
                <p className="text-muted-foreground mb-6">
                  We're having trouble loading available routes. Please check your internet connection and try again.
                </p>
                <div className="flex gap-3 justify-center">
                  <Button onClick={() => window.location.reload()} variant="outline">
                    Try Again
                  </Button>
                  <Button onClick={() => navigate('/')} variant="accent">
                    Go Home
                  </Button>
                </div>
              </div>
            ) : filteredRoutes.length === 0 ? (
              // No routes found state
              <div className="text-center py-12 bg-card rounded-xl border border-border">
                <div className="text-6xl mb-4">🚍</div>
                <h3 className="text-lg font-semibold text-foreground mb-2">No Routes Found</h3>
                <p className="text-muted-foreground mb-6">
                  No buses are available for {searchParams.from} → {searchParams.to} on {searchParams.date}.
                  <br />
                  Please try searching for different dates or routes.
                </p>
                <div className="flex gap-3 justify-center">
                  <Button onClick={() => navigate('/')} variant="outline">
                    Search Again
                  </Button>
                  <Button onClick={() => navigate('/')} variant="accent">
                    View All Routes
                  </Button>
                </div>
              </div>
            ) : (
              // Success state with routes
              <div className="space-y-4">
                {filteredRoutes.map((route: any, index) => {
                  // Assign specific buses to specific routes based on route ID
                  // Now with better distribution - each bus gets exactly one route
                  const busAssignment = [
                    { routeId: 1, busIndex: 0 }, // Virac → San Andres gets bus 0 (Bus 1: 567)
                    { routeId: 2, busIndex: 1 }, // Virac → Bato gets bus 1 (Bus 2: 907)
                    { routeId: 3, busIndex: 2 }, // Virac → Pandan gets bus 2 (Bus 3: 897)
                    { routeId: 4, busIndex: 3 }, // Virac → Bagamanoc gets bus 3 (Bus 4: 876)
                    { routeId: 5, busIndex: 4 }, // Virac → San Miguel gets bus 4 (Bus 5: 867)
                    { routeId: 6, busIndex: 5 }, // Virac → Viga gets bus 5 (Bus 6: 765)
                    { routeId: 7, busIndex: 6 }, // Virac → Caramoran gets bus 6 (Bus 7: 457)
                    { routeId: 8, busIndex: 7 }, // Virac → Baras gets bus 7 (Bus 8: 769)
                    { routeId: 9, busIndex: 8 }, // Virac → Gigmoto gets bus 8 (Bus 9: 887)
                  ];

                  const assignedBusIndex = busAssignment.find(assignment => assignment.routeId === route.id)?.busIndex || 0;
                  const bus = buses[assignedBusIndex] || {
                    id: route.id,
                    number: `BUS-${route.id}`,
                    name: "CAT ISLAND",
                    capacity: 50,
                    availableSeats: 50,
                    totalBookedSeats: 0,
                    routes: []
                  };

                  // Parse schedule string into individual times for display
                  const scheduleTimes = route.schedule ? route.schedule.split(',').map((time: string) => time.trim()) : ['07:00'];
                  const firstSchedule = scheduleTimes[0];

                  // Determine days from assigned bus for this route if available
                  let daysText = '';
                  if (bus && bus.routes && Array.isArray(bus.routes)) {
                    const matched = (bus.routes as any[]).find(r => r.id === route.id);
                    if (matched) daysText = matched.days || '';
                  }

                  return (
                    <div
                      key={`${route.origin}-${route.destination}-${route.id}`}
                      className="animate-slide-up"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <BusCard
                        id={bus.id}
                        number={bus.number}
                        name={bus.name}
                        capacity={bus.capacity}
                        availableSeats={bus.availableSeats}
                        totalBookedSeats={bus.totalBookedSeats}
                        operator={bus.name}
                        departureTime={firstSchedule}
                        arrivalTime={calculateArrivalTime(firstSchedule, route.duration || '2h 30m')}
                        duration={route.duration || '2h 30m'}
                        from={route.origin}
                        to={route.destination}
                        price={route.price || 120}
                        amenities={['AC']}
                        busType="Air-conditioned"
                        routeId={route.id}
                        scheduleTimes={scheduleTimes}
                        days={daysText}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default RoutesPage;
