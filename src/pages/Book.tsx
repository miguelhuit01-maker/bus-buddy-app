import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { hasBackend, apiBase } from '@/config';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import BackendNotice from '@/components/BackendNotice';
import { BookingConfirmationDialog } from '@/components/BookingConfirmationDialog';
import { RouteMap } from '@/components/RouteMap';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const Book = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [routes, setRoutes] = useState<any[]>([]);
  const [routeId, setRouteId] = useState<number | null>(null);
  const [seats, setSeats] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [selectedSchedule, setSelectedSchedule] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [bookingConfirmationData, setBookingConfirmationData] = useState<any>(null);

  // Validation dialog state
  const [showValidationDialog, setShowValidationDialog] = useState(false);
  const [validationMessage, setValidationMessage] = useState<string>('');

  useEffect(() => {
    if (!hasBackend) return;
    fetch(`${apiBase}/routes`).then((r) => r.json()).then(setRoutes).catch(() => setRoutes([]));
  }, []);

  // Reset schedule when route changes
  useEffect(() => {
    if (routeId) {
      const selectedRoute = routes.find(r => r.id === routeId);
      if (selectedRoute) {
        // If route has schedule data, parse it into individual times
        const availableSchedules = selectedRoute.schedule
          ? selectedRoute.schedule.split(',').map((time: string) => time.trim())
          : ['06:00', '11:00', '16:00']; // Default schedules: 6:00 AM, 11:00 AM, 4:00 PM
        setSelectedSchedule(availableSchedules[0] || '');
      }
    }
  }, [routeId, routes]);

  const handleBook = async () => {
    setMsg(null);

    if (!user) {
      navigate('/signin');
      return;
    }

    if (!routeId) {
      setValidationMessage('Please select a route');
      setShowValidationDialog(true);
      return;
    }

    if (!selectedSchedule) {
      setValidationMessage('Please select a schedule');
      setShowValidationDialog(true);
      return;
    }

    if (!selectedDate) {
      setValidationMessage('Please select a travel date');
      setShowValidationDialog(true);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify({ routeId, seats, schedule: selectedSchedule }),
      });
      if (!res.ok) {
        const e = await res.json();
        setMsg(e?.error || 'Booking failed');
      } else {
        const booking = await res.json();

        // Generate seat numbers (4 seats per row to match seat map)
        const seatsPerRow = 4;
        const seatNumbers = Array.from({ length: seats }, (_, i) => {
          const row = String.fromCharCode(77 + Math.floor(i / seatsPerRow)); // M, N, O, etc.
          const seatNumber = (i % seatsPerRow) + 1;
          return `${row}${seatNumber}`;
        });

        // Get route details
        const selectedRoute = routes.find(r => r.id === routeId);

        // Prepare confirmation data
        const normalizeDuration = (val: any) => {
          if (val === undefined || val === null) return '—';
          if (typeof val === 'number') {
            // treat numbers as minutes
            const m = val;
            const h = Math.floor(m / 60);
            const mm = m % 60;
            if (h > 0 && mm > 0) return `${h}h ${mm}m`;
            if (h > 0) return `${h}h`;
            return `${mm}m`;
          }
          const s = String(val).trim();
          if (/^\d+$/.test(s)) {
            const m = parseInt(s, 10);
            const h = Math.floor(m / 60);
            const mm = m % 60;
            if (h > 0 && mm > 0) return `${h}h ${mm}m`;
            if (h > 0) return `${h}h`;
            return `${mm}m`;
          }
          return s;
        };

        setBookingConfirmationData({
          id: `TKT-${booking.id}-1`,
          route: {
            origin: selectedRoute?.origin || 'Unknown',
            destination: selectedRoute?.destination || 'Unknown',
            schedule: selectedSchedule,
            duration: normalizeDuration(selectedRoute?.duration),
            price: selectedRoute?.price || 120,
          },
          seats: seats,
          seatNumbers: seatNumbers,
          date: new Date().toISOString().split('T')[0],
          operator: 'CAT ISLAND'
        });

        setShowConfirmation(true);
        // Refresh bus availability across the app
        queryClient.invalidateQueries({ queryKey: ['buses'] });
        await queryClient.refetchQueries({ queryKey: ['buses'], exact: false });
      }
    } catch (e: any) {
      setMsg(e.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-24">
        <div className="max-w-xl mx-auto bg-card rounded-xl p-8 shadow-md">
          <h1 className="text-2xl font-bold text-foreground mb-4">Book a Trip</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Use this page to book a trip. Bookings will be saved to the database and appear in your tickets.
          </p>

          <div className="grid gap-4">
            <BackendNotice />
            <div className="grid gap-2">
              <Label className="text-sm text-muted-foreground">Route</Label>
              <Select value={routeId ? String(routeId) : ''} onValueChange={(value) => setRouteId(value ? Number(value) : null)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a route" />
                </SelectTrigger>
                <SelectContent>
                  {routes.map((r) => (
                    <SelectItem key={r.id} value={String(r.id)}>
                      {r.origin} → {r.destination} — ₱{r.price}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Route Map Section */}
            {routeId && (
              <div className="mt-4">
                <RouteMap 
                  origin={routes.find(r => r.id === routeId)?.origin || ''}
                  destination={routes.find(r => r.id === routeId)?.destination || ''}
                  onDistanceCalculated={(distance) => {
                    // Optional: You can use this callback to update state or show additional info
                    console.log(`Distance calculated: ${distance.toFixed(2)} km`);
                  }}
                />
              </div>
            )}

            {routeId && (
              <div className="grid gap-2">
                <Label className="text-sm text-muted-foreground">Schedule</Label>
                <Select value={selectedSchedule} onValueChange={setSelectedSchedule}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a schedule" />
                  </SelectTrigger>
                  <SelectContent>
                    {routes.find(r => r.id === routeId)?.schedule ? (
                      routes.find(r => r.id === routeId)?.schedule.split(',').map((time: string, index: number) => {
                        const trimmedTime = time.trim();
                        const displayTime = `${trimmedTime.replace(':', ':')}`;
                        return (
                          <SelectItem key={`${trimmedTime}-${index}`} value={trimmedTime}>
                            {displayTime}
                          </SelectItem>
                        );
                      })
                    ) : (
                      <>
                        <SelectItem value="06:00">06:00 AM</SelectItem>
                        <SelectItem value="11:00">11:00 AM</SelectItem>
                        <SelectItem value="16:00">04:00 PM</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Date Selector */}
            <div className="grid gap-2">
              <Label className="text-sm text-muted-foreground">Travel Date</Label>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="grid gap-2">
              <Label className="text-sm text-muted-foreground">Seats</Label>
              <Input type="number" min={1} value={seats} onChange={(e) => setSeats(Number(e.target.value))} />
            </div>

            {/* Only show error messages, not success messages (success is handled by the notification) */}
            {msg && msg.includes('failed') && <div className="text-sm text-destructive">{msg}</div>}

            <div className="flex gap-3">
              <Button onClick={() => navigate(-1)}>Go Back</Button>
              <Button variant="accent" onClick={handleBook} disabled={loading}>{loading ? 'Booking...' : 'Book Now'}</Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Booking Confirmation Dialog */}
      {bookingConfirmationData && (
        <BookingConfirmationDialog
          isOpen={showConfirmation}
          onClose={() => setShowConfirmation(false)}
          bookingData={bookingConfirmationData}
          onConfirm={() => {
            setMsg('Booking confirmed successfully!');
            setShowConfirmation(false);
            // Show success toast notification
            toast({ 
              title: 'Booking Confirmed!', 
              description: 'Your trip has been successfully booked.' 
            });
          }}
        />
      )}

      {/* Success message with better design */}
      {msg && (
        <div className="fixed bottom-4 right-4 z-50">
          <div className="bg-primary text-primary-foreground px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-slide-up">
            <div className="w-6 h-6 rounded-full bg-primary-foreground flex items-center justify-center">
              <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
              </svg>
            </div>
            <div>
              <p className="font-medium">Success!</p>
              <p className="text-sm">{msg}</p>
            </div>
            <button
              onClick={() => setMsg(null)}
              className="text-primary-foreground hover:text-primary transition-colors"
              aria-label="Close"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Validation dialog for missing fields */}
      <AlertDialog open={showValidationDialog} onOpenChange={setShowValidationDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Missing information</AlertDialogTitle>
            <AlertDialogDescription>{validationMessage}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowValidationDialog(false)}>OK</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Book;
