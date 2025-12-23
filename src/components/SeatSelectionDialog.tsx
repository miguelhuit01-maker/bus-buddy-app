import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface SeatSelectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (seatNumbers: string[]) => void;
  seats: number;
  bookingId: number;
  busCapacity?: number;
}

export function SeatSelectionDialog({ isOpen, onClose, onConfirm, seats, bookingId, busCapacity = 50, occupiedSeats = [] }: SeatSelectionDialogProps & { occupiedSeats?: string[] }) {
  const { toast } = useToast();
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [seatLayout, setSeatLayout] = useState<{id: string, type: 'window' | 'aisle' | 'driver' | 'empty', row: string, seat: string, available: boolean}[]>([]);

  // Generate professional seat layout based on bus capacity
  useEffect(() => {
    // Create a realistic bus seat layout with different seat types
    // Calculate rows needed for the bus capacity (4 seats per row: 2 left + 2 right)
    const seatsPerRow = 4;
    const rows = Math.ceil(busCapacity / seatsPerRow);
    const layout: {id: string, type: 'window' | 'aisle' | 'driver' | 'empty', row: string, seat: string, available: boolean}[] = [];

    // Add driver seat (row 0)
    layout.push({
      id: 'driver',
      type: 'driver',
      row: '0',
      seat: 'DRIVER',
      available: false
    });

    // Create seat rows (M, N, O, etc.) - only create as many seats as the bus capacity
    let seatCount = 0;
    for (let row = 0; row < rows && seatCount < busCapacity; row++) {
      const rowLetter = String.fromCharCode(77 + row); // M, N, O, etc.

      // Left side seats
      if (seatCount < busCapacity) {
        // Window seat
        layout.push({
          id: `${rowLetter}1`,
          type: 'window',
          row: rowLetter,
          seat: '1',
          available: true
        });
        seatCount++;
      }

      if (seatCount < busCapacity) {
        // Aisle seat
        layout.push({
          id: `${rowLetter}2`,
          type: 'aisle',
          row: rowLetter,
          seat: '2',
          available: true
        });
        seatCount++;
      }

      // Right side seats
      if (seatCount < busCapacity) {
        // Aisle seat
        layout.push({
          id: `${rowLetter}3`,
          type: 'aisle',
          row: rowLetter,
          seat: '3',
          available: true
        });
        seatCount++;
      }

      if (seatCount < busCapacity) {
        // Window seat
        layout.push({
          id: `${rowLetter}4`,
          type: 'window',
          row: rowLetter,
          seat: '4',
          available: true
        });
        seatCount++;
      }
    }

    // Add some empty space at the back (emergency exit area)
    layout.push({
      id: 'exit',
      type: 'empty',
      row: 'EXIT',
      seat: 'EXIT',
      available: false
    });

    setSeatLayout(layout);
  }, [busCapacity]);

  const handleSeatSelect = (seatId: string) => {
    setSelectedSeats(prev => {
      if (prev.includes(seatId)) {
        return prev.filter(s => s !== seatId);
      } else if (prev.length < seats) {
        return [...prev, seatId];
      } else {
        toast({
          title: 'Seat Limit Reached',
          description: `You can only select ${seats} seats for this booking.`,
          variant: 'destructive'
        });
        return prev;
      }
    });
  };

  const handleConfirm = () => {
    if (selectedSeats.length !== seats) {
      toast({
        title: 'Seat Selection Required',
        description: `Please select exactly ${seats} seats.`,
        variant: 'destructive'
      });
      return;
    }

    onConfirm(selectedSeats);
    onClose();
  };

  const handleAutoAssign = () => {
    // Find first available seats, prioritizing window seats
    const availableSeats: string[] = [];

    // First try to find window seats
    const windowSeats = seatLayout.filter(seat =>
      seat.type === 'window' &&
      seat.available &&
      !selectedSeats.includes(seat.id) &&
      !occupiedSeats.includes(seat.id)
    );

    // Then try aisle seats if needed
    const aisleSeats = seatLayout.filter(seat =>
      seat.type === 'aisle' &&
      seat.available &&
      !selectedSeats.includes(seat.id) &&
      !occupiedSeats.includes(seat.id)
    );

    // Combine and take first N seats
    const allAvailable = [...windowSeats.map(s => s.id), ...aisleSeats.map(s => s.id)];

    if (allAvailable.length >= seats) {
      setSelectedSeats(allAvailable.slice(0, seats));
    } else {
      toast({
        title: 'Not Enough Seats',
        description: `Could not auto-assign ${seats} seats. Please select manually.`,
        variant: 'destructive'
      });
    }
  };

  const getSeatClassName = (seat: {id: string, type: 'window' | 'aisle' | 'driver' | 'empty', row: string, seat: string, available: boolean}) => {
    if (!seat.available) {
      return 'bg-gray-200 text-gray-400 cursor-not-allowed';
    }

    if (occupiedSeats.includes(seat.id)) {
      return 'bg-red-500 text-white cursor-not-allowed';
    }

    if (selectedSeats.includes(seat.id)) {
      return 'bg-primary text-primary-foreground border-2 border-primary-foreground';
    }

    // Different colors for different seat types
    if (seat.type === 'window') {
      return 'bg-blue-100 hover:bg-blue-200 border border-blue-300';
    }

    if (seat.type === 'aisle') {
      return 'bg-green-100 hover:bg-green-200 border border-green-300';
    }

    if (seat.type === 'driver') {
      return 'bg-gray-300 text-gray-600 cursor-not-allowed';
    }

    if (seat.type === 'empty') {
      return 'bg-transparent cursor-not-allowed';
    }

    return 'bg-card border border-border hover:bg-primary/10';
  };

  const getSeatLabel = (seat: {id: string, type: 'window' | 'aisle' | 'driver' | 'empty', row: string, seat: string, available: boolean}) => {
    if (seat.id === 'driver') return 'Driver';
    if (seat.id === 'exit') return 'Exit';
    return seat.id;
  };

  // Group seats by row for display
  const getSeatsByRow = () => {
    const rowsMap = new Map<string, {id: string, type: 'window' | 'aisle' | 'driver' | 'empty', row: string, seat: string, available: boolean}[]>();

    seatLayout.forEach(seat => {
      if (!rowsMap.has(seat.row)) {
        rowsMap.set(seat.row, []);
      }
      rowsMap.get(seat.row)?.push(seat);
    });

    return Array.from(rowsMap.entries());
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Assign Seats for Booking #{bookingId}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="flex items-center justify-between">
            <Label>Seats to assign: {selectedSeats.length}/{seats}</Label>
            <Button variant="outline" size="sm" onClick={handleAutoAssign}>
              Auto Assign
            </Button>
          </div>

              {/* Seat Legend */}
          <div className="bg-muted rounded-lg p-3">
            <h4 className="font-medium mb-2">Seat Legend</h4>
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 border border-blue-300 rounded flex items-center justify-center text-xs">M1</div>
                <span className="text-sm">Window Seat</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-green-100 border border-green-300 rounded flex items-center justify-center text-xs">M2</div>
                <span className="text-sm">Aisle Seat</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary text-primary-foreground border-2 border-primary-foreground rounded flex items-center justify-center text-xs">M1</div>
                <span className="text-sm">Selected</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-red-500 text-white rounded flex items-center justify-center text-xs">M1</div>
                <span className="text-sm">Occupied</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gray-300 text-gray-600 rounded flex items-center justify-center text-xs">DR</div>
                <span className="text-sm">Driver</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-transparent border-2 border-dashed border-gray-400 rounded flex items-center justify-center text-xs">—</div>
                <span className="text-sm">Empty Space</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gray-200 text-gray-400 rounded flex items-center justify-center text-xs">X</div>
                <span className="text-sm">Not Available</span>
              </div>
            </div>
          </div>

          {/* Professional Bus Seat Layout */}
          <div className="bg-card rounded-lg p-4 border border-border">
            <h4 className="font-medium mb-4 text-center">Bus Seat Map</h4>

            {/* Bus layout container */}
            <div className="relative">
              {/* Bus outline */}
              <div className="border-2 border-gray-300 rounded-lg p-4 mb-4">
                {/* Seat rows */}
                <div className="space-y-3">
                  {getSeatsByRow().map(([row, rowSeats]) => (
                    <div key={row} className="flex items-center justify-between">
                      {/* Row label */}
                      <div className="w-8 text-sm font-medium text-gray-500">{row}</div>

                      {/* Left side seats */}
                      <div className="flex gap-2">
                        {rowSeats.filter(seat => seat.seat === '1' || seat.seat === '2').map(seat => (
                          <button
                            key={seat.id}
                            className={`w-8 h-8 rounded flex items-center justify-center text-xs font-medium transition-colors ${getSeatClassName(seat)}`}
                            onClick={() => seat.available && !occupiedSeats.includes(seat.id) && handleSeatSelect(seat.id)}
                            disabled={!seat.available || occupiedSeats.includes(seat.id)}
                          >
                            {getSeatLabel(seat)}
                          </button>
                        ))}
                      </div>

                      {/* Aisle */}
                      <div className="w-8 flex justify-center">
                        <div className="w-1 bg-gray-300 rounded-full"></div>
                      </div>

                      {/* Right side seats */}
                      <div className="flex gap-2">
                        {rowSeats.filter(seat => seat.seat === '3' || seat.seat === '4').map(seat => (
                          <button
                            key={seat.id}
                            className={`w-8 h-8 rounded flex items-center justify-center text-xs font-medium transition-colors ${getSeatClassName(seat)}`}
                            onClick={() => seat.available && !occupiedSeats.includes(seat.id) && handleSeatSelect(seat.id)}
                            disabled={!seat.available || occupiedSeats.includes(seat.id)}
                          >
                            {getSeatLabel(seat)}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bus front indicator */}
              <div className="text-center mb-2">
                <div className="text-sm font-medium text-gray-600">FRONT OF BUS</div>
                <div className="w-full h-1 bg-gray-300 rounded-full"></div>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg p-4 border border-border">
            <h4 className="font-medium mb-2">Selected Seats</h4>
            <div className="flex flex-wrap gap-2">
              {selectedSeats.length > 0 ? (
                selectedSeats.map(seatId => {
                  const seat = seatLayout.find(s => s.id === seatId);
                  return (
                    <span key={seatId} className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm">
                      {seatId} ({seat?.type === 'window' ? 'Window' : 'Aisle'})
                    </span>
                  );
                })
              ) : (
                <span className="text-muted-foreground text-sm">No seats selected yet</span>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleConfirm} className="flex-1" disabled={selectedSeats.length !== seats}>
            Confirm Seat Assignment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
