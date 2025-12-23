import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Ticket, Calendar, MapPin, Clock, QrCode, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface BookingConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  bookingData: {
    id: string;
    route: {
      origin: string;
      destination: string;
      schedule: string;
      duration: string;
      price: number;
    };
    seats: number;
    seatNumbers: string[];
    date: string;
    operator: string;
  };
  onConfirm?: () => void;
}

export function BookingConfirmationDialog({ isOpen, onClose, bookingData, onConfirm }: BookingConfirmationDialogProps) {
  const { toast } = useToast();
  const [isDownloading, setIsDownloading] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrGenerating, setQrGenerating] = useState(false);

  // Helper: normalize duration into minutes and friendly string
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

  const formatDurationFriendly = (duration: any): string => {
    const mins = parseDurationToMinutes(duration);
    if (mins <= 0) return '—';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h > 0 && m > 0) return `${h} hour ${m} minutes`;
    if (h > 0) return `${h} hour`;
    return `${m} minutes`;
  };

  // Calculate arrival time based on departure and duration
  const calculateArrivalTime = (departure: string, duration: any): string => {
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

      const durationMins = parseDurationToMinutes(duration) || 0;
      const totalMinutes = hours * 60 + minutes + durationMins;
      const finalHours24 = Math.floor((totalMinutes / 60)) % 24;
      const finalMins = totalMinutes % 60;
      const period = finalHours24 >= 12 ? 'PM' : 'AM';
      const hour12 = finalHours24 % 12 || 12;

      return `${hour12}:${finalMins.toString().padStart(2, '0')} ${period}`;
    } catch (error) {
      return '—';
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      // Create ticket data for download
      const ticketData = {
        bookingId: bookingData.id,
        route: `${bookingData.route.origin} → ${bookingData.route.destination}`,
        date: bookingData.date,
        departureTime: bookingData.route.schedule,
        arrivalTime: calculateArrivalTime(bookingData.route.schedule, bookingData.route.duration),
        seats: bookingData.seats,
        seatAssignment: 'To be assigned by admin',
        operator: bookingData.operator,
        price: bookingData.route.price,
        status: 'upcoming'
      };

      // Convert to JSON and create download
      const blob = new Blob([JSON.stringify(ticketData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ticket_${bookingData.id}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: 'Download Successful',
        description: 'Your ticket has been downloaded successfully.',
      });
    } catch (error) {
      console.error('Download ticket failed', error);
      toast({
        title: 'Download Failed',
        description: 'Failed to download ticket. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleQRCode = async () => {
    setQrGenerating(true);
    try {
      const mod = await import('qrcode');
      const toDataURL = (mod as any).toDataURL ?? (mod as any).default?.toDataURL;
      if (!toDataURL) throw new Error('qrcode not available');

      // Create a payload for the QR — can be a URL to the ticket or minimal JSON
      const payload = JSON.stringify({ bookingId: bookingData.id, route: `${bookingData.route.origin}→${bookingData.route.destination}`, date: bookingData.date });
      const dataUrl = await toDataURL(payload, { width: 300, margin: 2 });
      setQrDataUrl(String(dataUrl));
      toast({ title: 'QR generated' });
    } catch (err) {
      console.error('QR generation failed', err);
      toast({ title: 'Error', description: 'Failed to generate QR' });
    } finally {
      setQrGenerating(false);
    }
  };

  const downloadQr = async () => {
    if (!qrDataUrl) return;
    try {
      const resp = await fetch(qrDataUrl);
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ticket_${bookingData.id}_qr.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast({ title: 'QR download started' });
    } catch (err) {
      console.error('QR download failed', err);
      toast({ title: 'Error', description: 'Failed to download QR' });
    }
  };

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">Booking Confirmation</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Status Banner */}
          <div className="bg-primary/10 text-primary px-4 py-2 text-sm font-medium rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4" />
              <span>{bookingData.id}</span>
            </div>
            <span className="capitalize">upcoming</span>
          </div>

          {/* Ticket Content */}
          <div className="bg-card rounded-xl border border-primary/30 p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              {/* Route Info */}
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">{bookingData.route.schedule}</p>
                  <p className="text-sm text-muted-foreground">{bookingData.route.origin}</p>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <div className="w-20 h-0.5 bg-border" />
                    <div className="w-2 h-2 rounded-full bg-accent" />
                  </div>
                  <span className="text-xs text-muted-foreground">{formatDurationFriendly(bookingData.route.duration)}</span>
                </div>

                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">
                    {calculateArrivalTime(bookingData.route.schedule, bookingData.route.duration)}
                  </p>
                  <p className="text-sm text-muted-foreground">{bookingData.route.destination}</p>
                </div>
              </div>

              {/* Details */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {bookingData.date}
                </span>
                <span className="font-semibold text-foreground">
                  {bookingData.operator}
                </span>
              </div>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="bg-muted rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4">Booking Summary</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Route</span>
                <span className="font-medium">{bookingData.route.origin} → {bookingData.route.destination}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date</span>
                <span className="font-medium">{bookingData.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Departure Time</span>
                <span className="font-medium">{bookingData.route.schedule}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Duration</span>
                <span className="font-medium">{formatDurationFriendly(bookingData.route.duration)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Number of Seats</span>
                <span className="font-medium">{bookingData.seats} seat(s)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Price per seat</span>
                <span className="font-medium">₱{bookingData.route.price.toFixed(2)}</span>
              </div>
              <div className="flex justify-between col-span-2">
                <span className="text-lg font-semibold">Total</span>
                <span className="text-lg font-semibold">₱{(bookingData.route.price * bookingData.seats).toFixed(2)}</span>
              </div>
            </div>

            {/* QR preview area (if generated) */}
            {qrDataUrl && (
              <div className="mt-4 flex items-center gap-4">
                <img src={qrDataUrl} alt="Booking QR" className="w-32 h-32 border p-2 bg-white rounded" />
                <div className="flex flex-col gap-2">
                  <Button onClick={downloadQr}>Download QR</Button>
                  <Button variant="ghost" onClick={() => { navigator.clipboard?.writeText(qrDataUrl); toast({ title: 'Copied', description: 'QR image URL copied to clipboard' }); }}>Copy QR URL</Button>
                </div>
              </div>
            )}
          </div>

          {/* Additional Info */}
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="text-lg font-semibold mb-4">Important Information</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>Please arrive at the terminal at least 30 minutes before departure.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>Bring a valid ID and this booking confirmation for check-in.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>Changes to bookings must be made at least 2 hours before departure.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>For assistance, contact customer service at support@catisland.com</span>
              </li>
            </ul>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Close
          </Button>
          <div className="flex gap-2 flex-1">
            <Button variant="secondary" onClick={async () => { if (!qrDataUrl) await handleQRCode(); else setQrDataUrl(null); }} className="flex-1">
              <QrCode className="w-4 h-4 mr-2" />
              {qrGenerating ? 'Generating...' : qrDataUrl ? 'Hide QR' : 'Generate QR'}
            </Button>
            <Button onClick={handleDownload} disabled={isDownloading} className="flex-1">
              <Download className="w-4 h-4 mr-2" />
              {isDownloading ? 'Downloading...' : 'Download'}
            </Button>
          </div>
          <Button onClick={handleConfirm} className="flex-1">
            Confirm Booking
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
