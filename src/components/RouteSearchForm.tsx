import { useState } from 'react';
import { MapPin, Calendar, Search, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';

interface RouteSearchFormProps {
  onSearch?: (params: { from: string; to: string; date: string }) => void;
}

const RouteSearchForm = ({ onSearch }: RouteSearchFormProps) => {
  const navigate = useNavigate();
  const [from, setFrom] = useState('Virac');
  const [to, setTo] = useState('San Andres');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Call parent callback if provided
    if (onSearch) {
      onSearch({ from, to, date });
    }
    // Navigate to routes page with search parameters
    const searchParams = new URLSearchParams({
      from,
      to,
      date
    });
    navigate(`/routes?${searchParams.toString()}`);
  };

  const swapLocations = () => {
    setFrom(to);
    setTo(from);
  };

  // Catanduanes locations
  const catanduanesLocations = [
    'Virac',
    'San Andres',
    'Bato',
    'Pandan',
    'Bagamanoc',
    'Baras',
    'Caramoran',
    'Gigmoto',
    'Viga',
    'Panganiban',
    'San Miguel'
  ];

  return (
    <form onSubmit={handleSearch} className="w-full">
      <div className="bg-card rounded-2xl shadow-lg p-4 md:p-6 border border-border">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* From */}
          <div className="relative">
            <label className="block text-sm font-medium text-muted-foreground mb-2">From</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary" />
              <Input
                type="text"
                placeholder="Departure city"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="pl-11"
              />
            </div>
          </div>

          {/* Swap Button (Desktop) */}
          <div className="hidden md:flex items-end justify-center pb-1">
            <button
              type="button"
              className="w-10 h-10 rounded-full border-2 border-border bg-card hover:border-primary hover:bg-primary/5 flex items-center justify-center transition-all group"
            >
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </button>
          </div>

          {/* To */}
          <div className="relative">
            <label className="block text-sm font-medium text-muted-foreground mb-2">To</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-accent" />
              <Input
                type="text"
                placeholder="Arrival city"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="pl-11"
              />
            </div>
          </div>

          {/* Date */}
          <div className="relative">
            <label className="block text-sm font-medium text-muted-foreground mb-2">Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="pl-11"
              />
            </div>
          </div>
        </div>

        {/* Search Button */}
        <div className="mt-6">
          <Button type="submit" variant="accent" size="lg" className="w-full md:w-auto">
            <Search className="w-5 h-5" />
            Search Buses
          </Button>
        </div>
      </div>
    </form>
  );
};

export default RouteSearchForm;
