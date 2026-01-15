import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { Ticket, Calendar, Bell, User as UserIcon, MapPin, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiBase } from '@/config';

const UserDashboard = () => {
  const { user } = useAuth();

  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${apiBase}/bookings/my`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        if (!res.ok) throw new Error('Failed to fetch bookings');
        const data = await res.json();
        setBookings(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchBookings();
  }, [user]);

  // Summary data (all real)
  const totalBookings = bookings.length;
  const upcomingTrips = bookings.filter(b => b.status === 'pending' || b.status === 'confirmed');
  // Notifications: only from real confirmed bookings
  const notifications = bookings
    .filter(b => b.status === 'confirmed')
    .map(b => ({
      id: b.id,
      message: `Your trip to ${(b.route?.to || b.route?.destination || 'Unknown')} on ${b.schedule || b.days || b.route?.departureTime || '-'} is confirmed!`,
      icon: <Bell className="w-4 h-4 text-primary" />,
    }));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto grid gap-8">
          {/* Top Section: Avatar, Welcome, Notifications */}
          <div className="flex flex-col md:flex-row items-center gap-6 bg-card rounded-xl p-8 shadow-md">
            <div className="flex flex-col items-center justify-center mr-8">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                <UserIcon className="w-12 h-12 text-primary" />
              </div>
              <span className="font-semibold text-lg text-foreground">{user?.name || user?.email}</span>
              <span className="text-sm text-muted-foreground">{user?.email}</span>
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-foreground mb-2">Welcome, {user?.name || user?.email}!</h1>
              <p className="text-muted-foreground mb-4">Here's a quick overview of your account and recent activity.</p>
              <div className="flex flex-col gap-2">
                {notifications.length === 0 && <div className="text-muted-foreground text-sm">No notifications yet.</div>}
                {notifications.map(n => (
                  <div key={n.id} className="flex items-center gap-2 bg-background rounded px-3 py-2 border text-sm text-muted-foreground mb-1">
                    {n.icon}
                    <span>{n.message}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-card rounded-lg p-6 shadow flex flex-col items-center justify-center">
              <Ticket className="w-8 h-8 text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground">{loading ? '...' : totalBookings}</div>
              <div className="text-sm text-muted-foreground">Total Bookings</div>
            </div>
            <div className="bg-card rounded-lg p-6 shadow flex flex-col items-center justify-center">
              <Calendar className="w-8 h-8 text-accent mb-2" />
              <div className="text-2xl font-bold text-foreground">{loading ? '...' : upcomingTrips.length}</div>
              <div className="text-sm text-muted-foreground">Upcoming Trips</div>
            </div>
            <div className="bg-card rounded-lg p-6 shadow flex flex-col items-center justify-center">
              <Bell className="w-8 h-8 text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground">{loading ? '...' : notifications.length}</div>
              <div className="text-sm text-muted-foreground">Notifications</div>
            </div>
          </div>

          {/* Schedule Card */}
          <div className="bg-card rounded-xl p-8 shadow-md mb-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Clock className="w-6 h-6 text-accent" /> My Schedules</h2>
            {loading ? (
              <div className="text-muted-foreground text-sm">Loading...</div>
            ) : bookings.length === 0 ? (
              <div className="text-muted-foreground text-sm">No schedules available. Book a trip to see schedules.</div>
            ) : (
              (() => {
                // Group schedules by route
                const map: Record<string, { routeText: string; times: string[]; days: string | null }[]> = {};
                bookings.forEach(b => {
                  const route = b.route || b;
                  const routeKey = `${route.origin || route.from || 'Unknown'}→${route.destination || route.to || 'Unknown'}`;
                  const times = [] as string[];
                  if (b.schedule) times.push(b.schedule);
                  else if (route.schedule) times.push(...route.schedule.split(',').map((t: string) => t.trim()));
                  if (!map[routeKey]) map[routeKey] = [];
                  map[routeKey].push({ routeText: routeKey, times: Array.from(new Set(times)), days: b.days || null });
                });

                const items = Object.values(map).flat();
                return (
                  <ul className="divide-y divide-border">
                    {items.map((it, idx) => (
                      <li key={idx} className="py-3 flex items-center justify-between">
                        <div>
                          <div className="font-medium">{it.routeText}</div>
                          <div className="text-sm text-muted-foreground">{it.times.length ? it.times.join(', ') : '—'}</div>
                        </div>
                        <div className="text-sm text-muted-foreground">{it.days || '—'}</div>
                      </li>
                    ))}
                  </ul>
                );
              })()
            )}
          </div>

          {/* Upcoming Trips List */}
          <div className="bg-card rounded-xl p-8 shadow-md">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Calendar className="w-6 h-6 text-accent" /> Upcoming Trips</h2>
            {loading ? (
              <div className="text-muted-foreground text-sm">Loading...</div>
            ) : upcomingTrips.length === 0 ? (
              <div className="text-muted-foreground text-sm">No upcoming trips. Book your next trip now!</div>
            ) : (
              <ul className="divide-y divide-border">
                {upcomingTrips.map(trip => (
                  <li key={trip.id} className="py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-primary" />
                      <span className="font-medium">
                        {(trip.route?.from || trip.route?.origin || 'Unknown')} &rarr; {(trip.route?.to || trip.route?.destination || 'Unknown')}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-muted-foreground text-sm">{trip.schedule || trip.days || trip.route?.departureTime || '-'}</span>
                      <span className={trip.status === 'confirmed' ? 'text-green-600 font-semibold' : trip.status === 'pending' ? 'text-yellow-600 font-semibold' : 'text-muted-foreground'}>{trip.status}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-card rounded-xl p-8 shadow-md flex flex-col md:flex-row gap-6 items-center justify-center">
            <a href="/book" className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium shadow hover:bg-primary/90 transition flex items-center gap-2">
              <Ticket className="w-5 h-5" /> Book a Trip
            </a>
            <a href="/tickets" className="px-6 py-3 rounded-lg bg-accent text-accent-foreground font-medium shadow hover:bg-accent/90 transition flex items-center gap-2">
              <Calendar className="w-5 h-5" /> View My Tickets
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default UserDashboard;
