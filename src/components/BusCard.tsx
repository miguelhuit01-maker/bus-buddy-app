import { Clock, MapPin, Users, Wifi, Snowflake, ChevronRight, Calendar, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

interface BusCardProps {
  id: number;
  number: string;
  name: string;
  capacity: number;
  availableSeats: number;
  totalBookedSeats: number;
  // Optional route information
  operator?: string;
  departureTime?: string;
  arrivalTime?: string;
  duration?: string;
  from?: string;
  to?: string;
  price?: number;
  amenities?: string[];
  busType?: string;
  routeId?: number;
  scheduleTimes?: string[];
  days?: string;
}

const BusCard = ({
  id,
  number,
  name,
  capacity,
  availableSeats,
  totalBookedSeats,
  operator,
  departureTime = '06:00',
  arrivalTime = '08:30',
  duration = '2h 30m',
  from = 'Virac',
  to = 'San Andres',
  price = 120,
  amenities = ['AC'],
  busType = 'Air-conditioned',
  routeId,
  scheduleTimes = [],
  days
}: BusCardProps) => {
  const navigate = useNavigate();
  const getAmenityIcon = (amenity: string) => {
    switch (amenity.toLowerCase()) {
      case 'wifi':
        return <Wifi className="w-4 h-4" />;
      case 'ac':
        return <Snowflake className="w-4 h-4" />;
      default:
        return null;
    }
  };

  // Calculate booking percentage for enhanced visual feedback
  const bookingPercentage = ((totalBookedSeats / capacity) * 100);
  const isHighDemand = bookingPercentage > 80;
  const isPopular = totalBookedSeats > 20;

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm hover:shadow-xl transition-all duration-300 hover:border-primary/30 group cursor-pointer animate-slide-up">
      <div className="p-4 md:p-6 relative overflow-hidden">
        {/* Enhanced hover effect background */}
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Popular badge */}
        {isPopular && (
          <div className="absolute top-4 right-4 flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded-full text-xs font-medium animate-slide-in">
            <Star className="w-3 h-3 fill-primary" />
            Popular
          </div>
        )}

        {/* High demand warning */}
        {isHighDemand && (
          <div className="absolute top-4 left-4 bg-destructive/10 text-destructive px-2 py-1 rounded-full text-xs font-medium animate-slide-in">
            High Demand
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          {/* Operator & Bus Type */}
          <div className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shadow-lg group-hover:shadow-primary/30 transition-transform duration-300 group-hover:scale-110">
              <span className="text-lg font-bold text-primary-foreground">{operator[0]}</span>
            </div>
            <div>
              <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{operator}</h3>
              <p className="text-sm text-muted-foreground">{busType}</p>
            </div>
          </div>

          {/* Time & Route */}
          <div className="flex items-center gap-4 md:gap-8">
            <div className="text-center group">
              <p className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">{departureTime}</p>
              <p className="text-sm text-muted-foreground">{from}</p>
              {days && <p className="text-xs text-muted-foreground mt-1">{days}</p>}
            </div>
            
            <div className="flex flex-col items-center gap-1">
              <p className="text-xs text-muted-foreground font-medium">{duration}</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <div className="w-16 md:w-24 h-0.5 bg-border relative overflow-hidden">
                  <div className="absolute inset-0 gradient-primary rounded-full animate-shimmer" style={{ width: '60%' }} />
                </div>
                <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              </div>
              <p className="text-xs text-muted-foreground">Direct</p>
            </div>

            <div className="text-center group">
              <p className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">{arrivalTime}</p>
              <p className="text-sm text-muted-foreground">{to}</p>
            </div>
          </div>

          {/* Amenities */}
          <div className="flex items-center gap-2">
            {amenities.map((amenity) => (
              <div
                key={amenity}
                className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-all duration-300 shadow-sm"
                title={amenity}
              >
                {getAmenityIcon(amenity)}
              </div>
            ))}
          </div>

          {/* Price & Seats */}
          <div className="flex items-center justify-between md:flex-col md:items-end gap-2">
            <div className="text-right space-y-1">
              <p className="text-2xl font-bold bg-gradient-to-r from-primary to-foreground bg-clip-text text-transparent">₱{price}</p>
              <p className={cn(
                "text-sm flex items-center gap-1 justify-end",
                availableSeats <= 5 ? "text-destructive animate-pulse" : "text-muted-foreground"
              )}>
                <Users className="w-4 h-4" />
                {availableSeats} seats left
              </p>
              {/* Enhanced Seat Availability Progress Bar */}
              <div className="mt-2 w-24">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span className="font-medium">Seats</span>
                  <span className="font-medium">{availableSeats}/{capacity}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-500 ease-out shadow-sm",
                      availableSeats <= 5 ? "bg-destructive animate-pulse" : "bg-primary",
                      isHighDemand ? "bg-warning" : ""
                    )}
                    style={{ 
                      width: `${(availableSeats / capacity) * 100}%`,
                      boxShadow: availableSeats <= 5 ? "0 0 8px rgba(239, 68, 68, 0.5)" : "0 0 8px rgba(16, 185, 129, 0.3)"
                    }}
                  />
                </div>
                {/* Low availability warning */}
                {availableSeats <= 3 && (
                  <p className="text-xs text-destructive mt-1 animate-bounce">Hurry! Only {availableSeats} left</p>
                )}
              </div>
            </div>
            <Button
              size="sm"
              className="group-hover:shadow-glow transition-all duration-300 hover:scale-105 bg-gradient-to-r from-primary to-primary/90 hover:from-primary hover:to-primary"
              onClick={() => {
                if (routeId) {
                  navigate(`/book?routeId=${routeId}`);
                } else {
                  navigate('/book');
                }
              }}
            >
              <span className="flex items-center gap-2">
                Book Now
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </Button>
          </div>
        </div>

        {/* Enhanced hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
      </div>
    </div>
  );
};

export default BusCard;
