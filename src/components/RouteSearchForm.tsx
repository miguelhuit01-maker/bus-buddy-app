import { useState, useEffect, useRef } from 'react';
import { MapPin, Calendar, Search, ArrowRight, X } from 'lucide-react';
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
  const [fromSuggestions, setFromSuggestions] = useState<string[]>([]);
  const [toSuggestions, setToSuggestions] = useState<string[]>([]);
  const [showFromSuggestions, setShowFromSuggestions] = useState(false);
  const [showToSuggestions, setShowToSuggestions] = useState(false);
  const [fromInputFocused, setFromInputFocused] = useState(false);
  const [toInputFocused, setToInputFocused] = useState(false);

  const fromInputRef = useRef<HTMLInputElement>(null);
  const toInputRef = useRef<HTMLInputElement>(null);
  const fromSuggestionsRef = useRef<HTMLDivElement>(null);
  const toSuggestionsRef = useRef<HTMLDivElement>(null);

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
    // Also swap suggestions
    setFromSuggestions(toSuggestions);
    setToSuggestions(fromSuggestions);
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

  // Filter suggestions based on input
  const filterSuggestions = (input: string, exclude?: string) => {
    if (!input.trim()) return [];
    return catanduanesLocations
      .filter(location => 
        location.toLowerCase().includes(input.toLowerCase()) && 
        (!exclude || location !== exclude)
      )
      .slice(0, 5); // Limit to 5 suggestions
  };

  const handleFromChange = (value: string) => {
    setFrom(value);
    const suggestions = filterSuggestions(value, to);
    setFromSuggestions(suggestions);
    setShowFromSuggestions(suggestions.length > 0 && fromInputFocused);
  };

  const handleToChange = (value: string) => {
    setTo(value);
    const suggestions = filterSuggestions(value, from);
    setToSuggestions(suggestions);
    setShowToSuggestions(suggestions.length > 0 && toInputFocused);
  };

  // Handle suggestion selection
  const selectFromSuggestion = (suggestion: string) => {
    setFrom(suggestion);
    setFromSuggestions([]);
    setShowFromSuggestions(false);
    fromInputRef.current?.blur();
  };

  const selectToSuggestion = (suggestion: string) => {
    setTo(suggestion);
    setToSuggestions([]);
    setShowToSuggestions(false);
    toInputRef.current?.blur();
  };

  // Handle input focus and blur
  const handleFromFocus = () => {
    setFromInputFocused(true);
    const suggestions = filterSuggestions(from, to);
    setFromSuggestions(suggestions);
    setShowFromSuggestions(suggestions.length > 0);
  };

  const handleFromBlur = () => {
    setFromInputFocused(false);
    // Delay hiding suggestions to allow click
    setTimeout(() => {
      if (!fromSuggestionsRef.current?.contains(document.activeElement)) {
        setShowFromSuggestions(false);
      }
    }, 100);
  };

  const handleToFocus = () => {
    setToInputFocused(true);
    const suggestions = filterSuggestions(to, from);
    setToSuggestions(suggestions);
    setShowToSuggestions(suggestions.length > 0);
  };

  const handleToBlur = () => {
    setToInputFocused(false);
    // Delay hiding suggestions to allow click
    setTimeout(() => {
      if (!toSuggestionsRef.current?.contains(document.activeElement)) {
        setShowToSuggestions(false);
      }
    }, 100);
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (fromSuggestionsRef.current && !fromSuggestionsRef.current.contains(event.target as Node)) {
        setShowFromSuggestions(false);
      }
      if (toSuggestionsRef.current && !toSuggestionsRef.current.contains(event.target as Node)) {
        setShowToSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <form onSubmit={handleSearch} className="w-full">
      <div className="bg-card rounded-2xl shadow-lg p-4 md:p-6 border border-border relative">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* From */}
          <div className="relative">
            <label className="block text-sm font-medium text-muted-foreground mb-2">From</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary" />
              <Input
                ref={fromInputRef}
                type="text"
                placeholder="Departure city"
                value={from}
                onChange={(e) => handleFromChange(e.target.value)}
                onFocus={handleFromFocus}
                onBlur={handleFromBlur}
                className="pl-11"
              />
              {from && (
                <button
                  type="button"
                  onClick={() => {
                    setFrom('');
                    setFromSuggestions([]);
                    setShowFromSuggestions(false);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            
            {/* From Suggestions */}
            {showFromSuggestions && fromSuggestions.length > 0 && (
              <div
                ref={fromSuggestionsRef}
                className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-50 animate-fade-in"
              >
                {fromSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => selectFromSuggestion(suggestion)}
                    className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors first:rounded-t-lg last:rounded-b-lg"
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4 text-primary" />
                      <span className="text-foreground">{suggestion}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Swap Button (Desktop) */}
          <div className="hidden md:flex items-end justify-center pb-1">
            <button
              type="button"
              onClick={swapLocations}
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
                ref={toInputRef}
                type="text"
                placeholder="Arrival city"
                value={to}
                onChange={(e) => handleToChange(e.target.value)}
                onFocus={handleToFocus}
                onBlur={handleToBlur}
                className="pl-11"
              />
              {to && (
                <button
                  type="button"
                  onClick={() => {
                    setTo('');
                    setToSuggestions([]);
                    setShowToSuggestions(false);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            
            {/* To Suggestions */}
            {showToSuggestions && toSuggestions.length > 0 && (
              <div
                ref={toSuggestionsRef}
                className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-50 animate-fade-in"
              >
                {toSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => selectToSuggestion(suggestion)}
                    className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors first:rounded-t-lg last:rounded-b-lg"
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4 text-accent" />
                      <span className="text-foreground">{suggestion}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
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
                min={new Date().toISOString().split('T')[0]}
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
