import { Clock, MapPin, Users, Wifi, Snowflake, ChevronRight, Calendar } from 'lucide-react';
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
  routeId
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

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-300 hover:border-primary/30 group">
      <div className="p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Operator & Bus Type */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
              <span className="text-lg font-bold text-primary-foreground">{operator[0]}</span>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{operator}</h3>
              <p className="text-sm text-muted-foreground">{busType}</p>
            </div>
          </div>

          {/* Time & Route */}
          <div className="flex items-center gap-4 md:gap-8">
            <div className="text-center">
              <p className="text-xl font-bold text-foreground">{departureTime}</p>
              <p className="text-sm text-muted-foreground">{from}</p>
            </div>
            
            <div className="flex flex-col items-center gap-1">
              <p className="text-xs text-muted-foreground">{duration}</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <div className="w-16 md:w-24 h-0.5 bg-border relative">
                  <div className="absolute inset-0 gradient-primary rounded-full" style={{ width: '60%' }} />
                </div>
                <div className="w-2 h-2 rounded-full bg-accent" />
              </div>
              <p className="text-xs text-muted-foreground">Direct</p>
            </div>

            <div className="text-center">
              <p className="text-xl font-bold text-foreground">{arrivalTime}</p>
              <p className="text-sm text-muted-foreground">{to}</p>
            </div>
          </div>

          {/* Amenities */}
          <div className="flex items-center gap-2">
            {amenities.map((amenity) => (
              <div
                key={amenity}
                className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground"
                title={amenity}
              >
                {getAmenityIcon(amenity)}
              </div>
            ))}
          </div>

          {/* Price & Seats */}
          <div className="flex items-center justify-between md:flex-col md:items-end gap-2">
            <div className="text-right">
              <p className="text-2xl font-bold text-primary">₱{price}</p>
              <p className={cn(
                "text-sm",
                availableSeats <= 5 ? "text-destructive" : "text-muted-foreground"
              )}>
                <Users className="w-4 h-4 inline mr-1" />
                {availableSeats} seats left
              </p>
              {/* Seat Availability Progress Bar */}
              <div className="mt-2 w-24">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Seats</span>
                  <span>{availableSeats}/{capacity}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className={cn(
                      "h-2 rounded-full transition-all",
                      availableSeats <= 5 ? "bg-destructive" : "bg-primary"
                    )}
                    style={{ width: `${(availableSeats / capacity) * 100}%` }}
                  />
                </div>
              </div>
            </div>
            <Button
              size="sm"
              className="group-hover:shadow-glow transition-shadow"
              onClick={() => {
                if (routeId) {
                  navigate(`/book?routeId=${routeId}`);
                } else {
                  navigate('/book');
                }
              }}
            >
              Book Now
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusCard;
