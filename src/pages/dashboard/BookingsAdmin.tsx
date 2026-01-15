import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiBase } from '@/config';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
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
import { SeatSelectionDialog } from '@/components/SeatSelectionDialog';

const BookingsAdmin = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState<number | null>(null);
  const [seatSelectionOpen, setSeatSelectionOpen] = useState(false);
  const [bookingToConfirm, setBookingToConfirm] = useState<number | null>(null);
  const [selectedSeatNumbers, setSelectedSeatNumbers] = useState<string[]>([]);
  const [occupiedSeats, setOccupiedSeats] = useState<string[]>([]);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState<number | null>(null);

  interface Booking {
    id: number;
    user?: { email: string };
    route?: { origin: string; destination: string };
    seats: number;
    status: string;
    createdAt: string;
    tickets?: Array<{ seatNo: string }>;
  }

  const fetchBookings = async () => {
    const res = await fetch(`${apiBase}/bookings`, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
    if (!res.ok) {
      if (res.status === 401) throw new Error('Unauthorized');
      throw new Error('Failed to fetch bookings');
    }
    return res.json();
  };

  const { data: bookings = [], isLoading, isError, error } = useQuery<Booking[]>({
    queryKey: ['bookings'],
    queryFn: fetchBookings,
    retry: (failureCount, error: any) => error?.message !== 'Unauthorized',
  });

  // Handle unauthorized errors
  React.useEffect(() => {
    if (isError && error) {
      if ((error as Error).message === 'Unauthorized') {
        toast({ title: 'Unauthorized', description: 'Please sign in as an admin' });
      }
    }
  }, [isError, error, toast]);

  // Update occupied seats when bookings change - route-specific
  React.useEffect(() => {
    const occupied: string[] = [];
    // Only include occupied seats from bookings that have the same route as the booking being confirmed
    if (bookingToConfirm) {
      const currentBooking = bookings.find(b => b.id === bookingToConfirm);
      if (currentBooking && currentBooking.route) {
        bookings.forEach(booking => {
          // Only include tickets from the same route
          if (booking.route && 
              booking.route.origin === currentBooking.route.origin && 
              booking.route.destination === currentBooking.route.destination &&
              booking.tickets && booking.tickets.length > 0) {
            booking.tickets.forEach((ticket: any) => {
              if (ticket.seatNo) {
                occupied.push(ticket.seatNo);
              }
            });
          }
        });
      }
    }
    setOccupiedSeats(occupied);
  }, [bookings, bookingToConfirm]);

  const updateBooking = useMutation({
    mutationFn: async ({ id, status, seatNumbers }: { id: number; status: string; seatNumbers?: string[] }) => {
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const body: any = { status };
      if (seatNumbers && seatNumbers.length > 0) {
        body.seatNumbers = seatNumbers;
      }
      const res = await fetch(`${apiBase}/bookings/${id}`, { method: 'PATCH', headers, body: JSON.stringify(body) });
      if (!res.ok) {
        if (res.status === 401) throw new Error('Unauthorized');
        if (res.status === 404) throw new Error('Booking not found');
        throw new Error('Failed to update booking');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast({ title: 'Booking updated' });
    },
    onError: (err: any) => {
      if (err?.message === 'Unauthorized') {
        toast({ title: 'Unauthorized', description: 'Please sign in as an admin' });
        navigate('/signin');
        return;
      }
      if (err?.message === 'Booking not found') {
        toast({ title: 'Error', description: 'Booking not found or already deleted' });
        return;
      }
      toast({ title: 'Error', description: err?.message || 'Failed to update booking' });
    },
  });

  const deleteBooking = useMutation({
    mutationFn: async (id: number) => {
      const headers: any = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`${apiBase}/bookings/${id}`, { method: 'DELETE', headers });
      if (!res.ok) {
        if (res.status === 401) throw new Error('Unauthorized');
        if (res.status === 404) throw new Error('Booking not found');
        throw new Error('Failed to delete booking');
      }
      return res.json();
    },
    onSuccess: () => {
      // Force refresh the bookings list to ensure UI updates
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast({ title: 'Booking removed' });
    },
    onError: (err: any) => {
      if (err?.message === 'Unauthorized') {
        toast({ title: 'Unauthorized', description: 'Please sign in as an admin' });
        navigate('/signin');
        return;
      }
      if (err?.message === 'Booking not found') {
        toast({ title: 'Error', description: 'Booking not found or already deleted' });
        // Refresh the bookings list to sync with backend
        queryClient.invalidateQueries({ queryKey: ['bookings'] });
        return;
      }
      toast({ title: 'Error', description: err?.message || 'Failed to delete booking' });
    },
    onSettled: () => {
      // Reset the booking to delete state
      setBookingToDelete(null);
    }
  });

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-foreground">Bookings</h2>
            {/* Badge for pending bookings */}
            <Badge className="bg-primary/10 text-primary">{bookings.filter((b:any) => b.status === 'pending').length}</Badge>
            {/* Small recent indicator if any bookings in last 5 minutes */}
            {bookings.some((b:any) => Date.now() - new Date(b.createdAt).getTime() < 5 * 60 * 1000) && (
              <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" title="New booking" />
            )}
          </div>
          <p className="text-muted-foreground">Manage bookings and change statuses.</p>
        </div>
      </div>

      <div className="bg-card rounded-md p-4">
        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading...</div>
        ) : bookings.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">No bookings found.</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Route</TableHead>
                <TableHead>Seats</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((b: any) => (
                <TableRow key={b.id}>
                  <TableCell>{b.user?.email ?? 'Guest'}</TableCell>
                  <TableCell>{b.route?.origin} → {b.route?.destination}</TableCell>
                  <TableCell>{b.seats}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span>{b.status}</span>
                      {Date.now() - new Date(b.createdAt).getTime() < 5 * 60 * 1000 && (
                        <Badge variant="destructive" className="px-2">New</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{new Date(b.createdAt).toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {(b.status === 'pending' || b.status === 'new') && (
                        <Button size="sm" variant="outline" onClick={() => {
                          setBookingToConfirm(b.id);
                          setConfirmDialogOpen(true);
                        }}>Confirm</Button>
                      )}
                      <Button size="sm" variant="secondary" onClick={() => {
                        setBookingToCancel(b.id);
                        setCancelDialogOpen(true);
                      }} disabled={b.status === 'cancelled' || b.status === 'confirmed'}>
                        Cancel
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => {
                        setBookingToDelete(b.id);
                        setDeleteDialogOpen(true);
                      }}>Delete</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Confirmation Dialog for Confirming Booking */}
      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Booking</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to confirm this booking? This will assign seats and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              onClick={() => {
                setConfirmDialogOpen(false);
                setBookingToConfirm(bookingToConfirm);
                setSeatSelectionOpen(true);
              }}
            >
              Continue to Seat Selection
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirmation Dialog for Cancelling Booking */}
      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Booking</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this booking? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => {
                if (bookingToCancel) {
                  updateBooking.mutateAsync({
                    id: bookingToCancel,
                    status: 'cancelled'
                  });
                }
                setCancelDialogOpen(false);
                setBookingToCancel(null);
              }}
            >
              Confirm Cancellation
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

          <SeatSelectionDialog
            isOpen={seatSelectionOpen}
            onClose={() => {
              setSeatSelectionOpen(false);
              setBookingToConfirm(null);
            }}
            onConfirm={(seatNumbers) => {
              setSelectedSeatNumbers(seatNumbers);
              if (bookingToConfirm) {
                updateBooking.mutateAsync({
                  id: bookingToConfirm,
                  status: 'confirmed',
                  seatNumbers: seatNumbers
                });
              }
              setSeatSelectionOpen(false);
              setBookingToConfirm(null);
            }}
            seats={bookings.find(b => b.id === bookingToConfirm)?.seats || 1}
            bookingId={bookingToConfirm || 0}
            busCapacity={50} // Default bus capacity, could be fetched from bus data
            occupiedSeats={occupiedSeats}
          />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this booking? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
              <Button
                variant="destructive"
                onClick={() => {
                  if (bookingToDelete) {
                    deleteBooking.mutateAsync(bookingToDelete)
                      .catch(() => {
                        // Dialog will be closed by the error handler
                      });
                    setDeleteDialogOpen(false);
                  }
                }}
              >
                Delete
              </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
};

export default BookingsAdmin;
