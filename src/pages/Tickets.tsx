import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Ticket, Calendar, MapPin, Clock, Download, QrCode, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { apiBase } from '@/config';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const TicketsPage = () => {
  const { toast } = useToast();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('all');
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [ticketToCancel, setTicketToCancel] = useState<string | null>(null);

  // Fetch real bookings from API
  const { data: bookings = [], isLoading, error } = useQuery({
    queryKey: ['bookings', 'my'],
    queryFn: async () => {
      const res = await fetch(`${apiBase}/bookings/my`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) throw new Error('Failed to fetch bookings');
      return res.json();
    },
    enabled: !!token
  });

  useEffect(() => {
    if (error) {
      toast({ title: 'Error', description: 'Failed to load tickets. Please try again.' });
    }
  }, [error, toast]);

  const cancelBooking = useMutation({
    mutationFn: async (bookingId: number) => {
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`${apiBase}/bookings/my/${bookingId}/cancel`, {
        method: 'PATCH',
        headers
      });
      if (!res.ok) {
        if (res.status === 401) throw new Error('Unauthorized');
        throw new Error('Failed to cancel booking');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings', 'my'] });
      toast({ title: 'Booking cancelled', description: 'Your booking has been successfully cancelled.' });
    },
    onError: (err: any) => {
      toast({ title: 'Error', description: err?.message || 'Failed to cancel booking' });
    },
  });

  // Helper function to determine if a booking is completed (travel date has passed)
  const isBookingCompleted = (bookingDate: string) => {
    try {
      const bookingDateObj = new Date(bookingDate);
      const today = new Date();
      // Consider booking completed if the travel date is before today
      return bookingDateObj < today;
    } catch (error) {
      return false;
    }
  };

  // Helper function to format duration for display
  const formatDurationFriendly = (duration: any): string => {
    const parseDurationToMinutes = (duration: any): number => {
      if (!duration && duration !== 0) return 0;
      // If number, assume minutes
      if (typeof duration === 'number') return duration;
      const s = String(duration).trim();
      // formats: '1h 30m', '90', '90m', '1:30', '2 Hours', '45 minutes'
      const hMatch = s.match(/(\d+)\s*h/i);
      const mMatch = s.match(/(\d+)\s*m/i);
      if (hMatch || mMatch) {
        const hours = hMatch ? parseInt(hMatch[1]) : 0;
        const mins = mMatch ? parseInt(mMatch[1]) : 0;
        return hours * 60 + mins;
      }
      if (s.includes(':')) {
        const [hh, mm] = s.split(':').map((t) => parseInt(t, 10) || 0);
        return hh * 60 + mm;
      }
      // plain number -> treat as minutes
      const num = parseFloat(s);
      if (!Number.isNaN(num)) return Math.round(num);
      return 0;
    };

    const mins = parseDurationToMinutes(duration);
    if (mins <= 0) return '—';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h > 0 && m > 0) return `${h} hours ${m} minutes`;
    if (h > 0) return `${h} hours`;
    return `${m} minutes`;
  };

  // Transform bookings data to ticket format
  const tickets = bookings.flatMap(booking => {
    if (!booking.route) return [];

    // Calculate arrival time based on departure and duration
    const calculateArrivalTime = (departure: string, duration: string): string => {
      try {
        let hours = 0, minutes = 0;
        if (departure.includes(':')) {
          const timeParts = departure.split(':');
          hours = parseInt(timeParts[0]) || 0;
          minutes = timeParts[1] ? parseInt(timeParts[1]) : 0;
        } else {
          hours = parseInt(departure) || 0;
          minutes = 0;
        }

        let durationHours = 2; // Default fallback
        if (duration) {
          const hoursMatch = duration.match(/(\d+)h/i);
          const minutesMatch = duration.match(/(\d+)m/i);

          if (hoursMatch && minutesMatch) {
            durationHours = parseInt(hoursMatch[1]) + (parseInt(minutesMatch[1]) / 60);
          } else if (duration.includes('Hours') || duration.includes('Hour')) {
            const num = parseFloat(duration);
            if (!isNaN(num)) durationHours = num;
          } else if (duration.includes('minutes') || duration.includes('minute')) {
            const minutes = parseInt(duration);
            durationHours = minutes / 60;
          } else if (duration.includes(':')) {
            const [h, m] = duration.split(':').map(Number);
            durationHours = h + (m / 60);
          } else {
            const num = parseFloat(duration);
            if (!isNaN(num)) durationHours = num;
          }
        }

        const arrivalHours = hours + durationHours;
        const formattedHours = Math.floor(arrivalHours) % 12 || 12;
        const arrivalMinutes = minutes + Math.round((durationHours % 1) * 60);
        const formattedMinutes = arrivalMinutes % 60;
        const period = Math.floor(arrivalHours) >= 12 ? 'PM' : 'AM';

        const finalHours = formattedHours + Math.floor(arrivalMinutes / 60);
        const finalMinutes = arrivalMinutes % 60;

        return `${finalHours % 12 || 12}:${finalMinutes.toString().padStart(2, '0')} ${period}`;
      } catch (error) {
        return '—';
      }
    };

    // Use actual seat assignments from the database
    const seats = booking.tickets && booking.tickets.length > 0 
      ? booking.tickets.map(ticket => ticket.seatNo)
      : Array.from({ length: booking.seats }, (_, i) => {
          const seatsPerRow = 4; // Matches SeatSelectionDialog layout (2 left + 2 right)
          const row = String.fromCharCode(77 + Math.floor(i / seatsPerRow)); // M, N, O, etc.
          const seatNumber = (i % seatsPerRow) + 1;
          return `${row}${seatNumber}`;
        });

    // Use booking's schedule if available, otherwise fall back to route's schedule
    // If route schedule contains multiple schedules, use the first one
    const routeSchedule = booking.route.schedule || '08:00';
    const departureTime = booking.schedule || routeSchedule.split(',')[0].trim() || '08:00';

    // Determine ticket status based on booking status and date
    let ticketStatus = booking.status;
    if (booking.status === 'pending') {
      ticketStatus = 'upcoming';
    } else if (booking.status === 'confirmed' && isBookingCompleted(booking.createdAt)) {
      ticketStatus = 'completed';
    }
    // Keep 'cancelled' status as is

    // Format duration for display
    const durationDisplay = formatDurationFriendly(booking.route.duration || '2h 30m');

    return seats.map((seat, index) => ({
      id: `TKT-${booking.id}-${index + 1}`,
      from: booking.route.origin,
      to: booking.route.destination,
      date: booking.createdAt?.split('T')[0] || '—',
      departureTime: departureTime,
      arrivalTime: calculateArrivalTime(departureTime, booking.route.duration || '2h 30m'),
      duration: durationDisplay,
      operator: 'CAT ISLAND', // Could be enhanced with bus info
      seat: seat,
      status: ticketStatus,
      price: booking.route.price || 120,
    }));
  });

  // Filter tickets based on active tab
  const filteredTickets = activeTab === 'all'
    ? tickets
    : tickets.filter(ticket => {
        if (activeTab === 'upcoming') return ticket.status === 'upcoming';
        if (activeTab === 'completed') return ticket.status === 'completed';
        if (activeTab === 'cancelled') return ticket.status === 'cancelled';
        return true;
      });
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">My Tickets</h1>
              <p className="text-muted-foreground">View and manage your bus tickets</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-8 p-1 bg-muted rounded-xl w-fit">
              <button
                className={cn(
                  "px-4 py-2 rounded-lg text-foreground font-medium",
                  activeTab === 'all' ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground transition-colors"
                )}
                onClick={() => setActiveTab('all')}
              >
                All Tickets
              </button>
              <button
                className={cn(
                  "px-4 py-2 rounded-lg text-foreground font-medium",
                  activeTab === 'upcoming' ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground transition-colors"
                )}
                onClick={() => setActiveTab('upcoming')}
              >
                Upcoming
              </button>
              <button
                className={cn(
                  "px-4 py-2 rounded-lg text-foreground font-medium",
                  activeTab === 'completed' ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground transition-colors"
                )}
                onClick={() => setActiveTab('completed')}
              >
                Completed
              </button>
              <button
                className={cn(
                  "px-4 py-2 rounded-lg text-foreground font-medium",
                  activeTab === 'cancelled' ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground transition-colors"
                )}
                onClick={() => setActiveTab('cancelled')}
              >
                Cancelled
              </button>
            </div>

            {/* Tickets List */}
            <div className="space-y-4">
              {filteredTickets.map((ticket, index) => (
                <div
                  key={ticket.id}
                  className={cn(
                    "bg-card rounded-2xl border border-border overflow-hidden animate-slide-up",
                    ticket.status === 'upcoming' && "border-primary/30"
                  )}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {/* Status Banner */}
                  <div className={cn(
                    "px-4 py-2 text-sm font-medium",
                    ticket.status === 'upcoming' ? "bg-primary/10 text-primary" :
                    ticket.status === 'cancelled' ? "bg-destructive/10 text-destructive" :
                    "bg-muted text-muted-foreground"
                  )}>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Ticket className="w-4 h-4" />
                        {ticket.id}
                      </span>
                      <span className="capitalize">{ticket.status}</span>
                    </div>
                  </div>

                  {/* Ticket Content */}
                  <div className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      {/* Route Info */}
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-foreground">{ticket.departureTime}</p>
                          <p className="text-sm text-muted-foreground">{ticket.from}</p>
                        </div>

                        <div className="flex flex-col items-center gap-1">
                          <span className="text-xs text-muted-foreground">{ticket.duration}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-primary" />
                            <div className="w-16 h-0.5 bg-border" />
                            <div className="w-2 h-2 rounded-full bg-accent" />
                          </div>
                        </div>

                        <div className="text-center">
                          <p className="text-2xl font-bold text-foreground">{ticket.arrivalTime}</p>
                          <p className="text-sm text-muted-foreground">{ticket.to}</p>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {ticket.date}
                        </span>
                        {ticket.status !== 'upcoming' && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            Seat {ticket.seat}
                          </span>
                        )}
                        <span className="font-semibold text-foreground">
                          {ticket.operator}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        {ticket.status === 'upcoming' && (
                          <>
                            <Button variant="outline" size="sm">
                              <QrCode className="w-4 h-4" />
                              QR Code
                            </Button>
                            <Button size="sm">
                              <Download className="w-4 h-4" />
                              Download
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => {
                                // Extract booking ID from ticket ID (TKT-35-1 -> 35)
                                const bookingId = ticket.id.split('-')[1];
                                setTicketToCancel(ticket.id);
                                setCancelDialogOpen(true);
                              }}
                            >
                              <X className="w-4 h-4" />
                              Cancel
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Cancel Confirmation Dialog */}
      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Booking</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this booking? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Booking</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => {
                if (ticketToCancel) {
                  const bookingId = ticketToCancel.split('-')[1];
                  cancelBooking.mutateAsync(Number(bookingId));
                }
                setCancelDialogOpen(false);
                setTicketToCancel(null);
              }}
            >
              Confirm Cancellation
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </div>
  );
};

export default TicketsPage;
