import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import useFormValidation from '@/hooks/useFormValidation';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiBase } from '@/config';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

type Route = { id: number; origin: string; destination: string; duration?: string; price?: number };

type Bus = { id: number; number: string; name: string; capacity?: number; availableSeats?: number; totalBookedSeats?: number; routes?: Route[] };

const BusesAdmin = () => {
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Bus | null>(null);
  const [form, setForm] = useState<Partial<Bus>>({ number: '', name: '', capacity: 50 });

  // Routes assignment UI
  const [openRoutesBus, setOpenRoutesBus] = useState<Bus | null>(null);
  const [routesList, setRoutesList] = useState<any[]>([]);
  const [selectedRouteIds, setSelectedRouteIds] = useState<number[]>([]);

  const { errors, validate, clearField, reset } = useFormValidation<Partial<Bus>>();

  const fetchBuses = async () => {
    const res = await fetch(`${apiBase}/buses`, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
    if (!res.ok) {
      if (res.status === 401) throw new Error('Unauthorized');
      throw new Error('Failed to fetch buses');
    }
    return res.json() as Promise<Bus[]>;
  };

  const { data: buses = [], isLoading, error } = useQuery<Bus[], Error>({ queryKey: ['buses'], queryFn: fetchBuses, retry: (fc, err: any) => err?.message !== 'Unauthorized' });

  React.useEffect(() => {
    if (error?.message === 'Unauthorized') {
      toast({ title: 'Unauthorized', description: 'Please sign in as an admin to manage buses' });
      navigate('/signin');
    }
  }, [error, toast, navigate]);

  const openCreate = () => {
    reset();
    setEditing(null);
    setForm({ number: '', name: '', capacity: 50 });
    setOpen(true);
  };

  const openEdit = (b: Bus) => {
    reset();
    setEditing(b);
    setForm({ number: b.number, name: b.name, capacity: b.capacity || 50 });
    setOpen(true);
  };

  const fetchAllRoutes = async () => {
    const res = await fetch(`${apiBase}/routes`, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
    if (!res.ok) throw new Error('Failed to fetch routes');
    return res.json();
  };

  const openManageRoutes = async (b: Bus) => {
    try {
      const routes = await fetchAllRoutes();
      setRoutesList(routes);
      setSelectedRouteIds((b as any).routes?.map((r: any) => r.id) || []);
      setOpenRoutesBus(b);
    } catch (err) {
      toast({ title: 'Error', description: 'Could not load routes' });
    }
  };

  const saveRoutes = async () => {
    if (!openRoutesBus) return;
    try {
      await updateBus.mutateAsync({ id: openRoutesBus.id, payload: { routeIds: selectedRouteIds } });
      setOpenRoutesBus(null);
    } catch (err: any) {
      if (err?.message === 'Unauthorized') {
        toast({ title: 'Unauthorized', description: 'Please sign in as an admin' });
        navigate('/signin');
      } else {
        toast({ title: 'Error', description: err?.message || 'Failed to save routes' });
      }
    }
  };

  const createBus = useMutation({
    mutationFn: async (payload: { number: string; name: string; capacity?: number }) => {
      const res = await fetch(`${apiBase}/buses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (res.status === 401) throw new Error('Unauthorized');
        throw new Error(err?.error || 'Failed to create bus');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buses'] });
      toast({ title: 'Bus created' });
    },
  });

  const updateBus = useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: Partial<Bus> & { routeIds?: number[] } }) => {
      const res = await fetch(`${apiBase}/buses/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (res.status === 401) throw new Error('Unauthorized');
        throw new Error(err?.error || 'Failed to update bus');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buses'] });
      toast({ title: 'Bus updated' });
    },
  });

  const deleteBus = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`${apiBase}/buses/${id}`, { method: 'DELETE', headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (res.status === 401) throw new Error('Unauthorized');
        throw new Error(err?.error || 'Failed to delete bus');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buses'] });
      toast({ title: 'Bus removed' });
    },
  });

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    const { valid, errors: vErrors } = validate(
      {
        number: (v) => (!v || !String(v).trim() ? 'Number is required' : undefined),
        name: (v) => (!v || !String(v).trim() ? 'Name is required' : undefined),
      },
      form as Partial<Bus>,
    );

    if (!valid) {
      toast({ title: 'Invalid input', description: Object.values(vErrors).filter(Boolean).join('; ') });
      return;
    }

    try {
      if (editing) {
        await updateBus.mutateAsync({ id: editing.id, payload: { number: String(form.number), name: String(form.name), capacity: Number(form.capacity) } });
      } else {
        await createBus.mutateAsync({ number: String(form.number), name: String(form.name), capacity: Number(form.capacity) });
      }
      setOpen(false);
    } catch (err: any) {
      if (err?.message === 'Unauthorized') {
        toast({ title: 'Unauthorized', description: 'Please sign in as an admin' });
        navigate('/signin');
      } else {
        toast({ title: 'Error', description: err?.message || 'Action failed' });
      }
    }
  };

  const handleDelete = async (b: Bus) => {
    if (!confirm(`Delete bus ${b.number} — ${b.name}?`)) return;
    try {
      await deleteBus.mutateAsync(b.id);
    } catch (err: any) {
      if (err?.message === 'Unauthorized') {
        toast({ title: 'Unauthorized', description: 'Please sign in as an admin' });
        navigate('/signin');
      } else {
        toast({ title: 'Error', description: err?.message || 'Delete failed' });
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Buses</h2>
          <p className="text-muted-foreground">Manage buses for the service.</p>
        </div>
        <div className="flex gap-2 items-center">
          <Button onClick={openCreate}>New Bus</Button>
        </div>
      </div>

      <div className="bg-card rounded-md p-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Number</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Capacity</TableHead>
              <TableHead>Available Seats</TableHead>
              <TableHead>Booked Seats</TableHead>
              <TableHead>Routes</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">Loading...</TableCell>
              </TableRow>
            ) : (
              (buses as Bus[]).map((b) => (
                <TableRow key={b.id}>
                  <TableCell>{b.number}</TableCell>
                  <TableCell>{b.name}</TableCell>
                  <TableCell>{b.capacity || 50}</TableCell>
                  <TableCell>
                    <span className={b.availableSeats && b.availableSeats <= 5 ? "text-destructive font-semibold" : ""}>
                      {b.availableSeats || 50}
                    </span>
                  </TableCell>
                  <TableCell>{b.totalBookedSeats || 0}</TableCell>
                  <TableCell>{(b.routes || []).length ? ((b.routes || []).map(r => `${r.origin}→${r.destination}`).slice(0,2).join(', ') + ((b.routes || []).length > 2 ? '...' : '')) : '—'}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEdit(b)}>
                        Edit
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => openManageRoutes(b)}>
                        Manage Routes
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(b)}>
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Bus' : 'Create Bus'}</DialogTitle>
            <DialogDescription>{editing ? 'Update bus' : 'Create a new bus'}</DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="space-y-4 mt-4">
            <div>
              <Input placeholder="Number" value={form.number || ''} onChange={(e) => { setForm({ ...form, number: e.target.value }); clearField('number'); }} required />
              {errors.number && <p className="text-sm text-destructive mt-1">{errors.number}</p>}
            </div>
            <div>
              <Input placeholder="Name" value={form.name || ''} onChange={(e) => { setForm({ ...form, name: e.target.value }); clearField('name'); }} required />
              {errors.name && <p className="text-sm text-destructive mt-1">{errors.name}</p>}
            </div>
            <div>
              <Input 
                type="number" 
                placeholder="Capacity" 
                value={form.capacity || 50} 
                onChange={(e) => { setForm({ ...form, capacity: parseInt(e.target.value) || 50 }); }} 
                min="1" 
                max="100" 
              />
            </div>

            <DialogFooter className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editing ? 'Save' : 'Create'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Manage Routes Dialog */}
      <Dialog open={!!openRoutesBus} onOpenChange={(v) => { if (!v) setOpenRoutesBus(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manage Routes for {openRoutesBus?.number}</DialogTitle>
            <DialogDescription>Select which routes this bus should serve.</DialogDescription>
          </DialogHeader>

          <div className="space-y-2 mt-4 max-h-96 overflow-auto">
            {routesList.length === 0 ? (
              <p className="text-muted-foreground">No routes available.</p>
            ) : (
              routesList.map((r) => (
                <div key={r.id} className="flex items-center gap-2 p-2 border-b last:border-b-0">
                  <Checkbox checked={selectedRouteIds.includes(r.id)} onCheckedChange={(checked) => {
                    const is = !!checked;
                    setSelectedRouteIds((s) => is ? Array.from(new Set([...s, r.id])) : s.filter(id => id !== r.id));
                  }} />
                  <div>
                    <div className="font-semibold">{r.origin} → {r.destination}</div>
                    <div className="text-sm text-muted-foreground">{r.duration} • ${r.price}</div>
                  </div>
                </div>
              ))
            )}
          </div>

          <DialogFooter className="flex gap-2 mt-4">
            <Button variant="outline" onClick={() => setOpenRoutesBus(null)}>Cancel</Button>
            <Button onClick={saveRoutes}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default BusesAdmin;
