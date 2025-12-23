import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiBase } from '@/config';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import useFormValidation from '@/hooks/useFormValidation';
import { Input } from '@/components/ui/input';

type RouteItem = {
  id: number;
  origin: string;
  destination: string;
  duration?: string | null;
  price?: number | null;
  schedule?: string | null;
};

const fetchRoutes = async () => {
  const res = await fetch(`${apiBase}/routes`);
  if (!res.ok) throw new Error('Failed to fetch routes');
  return res.json() as Promise<RouteItem[]>;
};

const RoutesAdmin = () => {
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const { toast } = useToast();

  const { data: routes = [], isLoading } = useQuery<RouteItem[], Error>({ queryKey: ['routes'], queryFn: fetchRoutes });

  const createRoute = useMutation<RouteItem, Error, Partial<RouteItem>>({
    mutationFn: async (payload: Partial<RouteItem>) => {
      const res = await fetch(`${apiBase}/routes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || 'Failed to create route');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['routes'] });
      toast({ title: 'Route created', description: 'The route was added successfully.' });
    },
    onError: (err: any) => toast({ title: 'Error', description: err?.message || 'Failed to create' }),
  });

  const updateRoute = useMutation<RouteItem, Error, { id: number; payload: Partial<RouteItem> }>({
    mutationFn: async ({ id, payload }: { id: number; payload: Partial<RouteItem> }) => {
      const res = await fetch(`${apiBase}/routes/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || 'Failed to update route');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['routes'] });
      toast({ title: 'Route updated', description: 'The route was updated.' });
    },
    onError: (err: any) => toast({ title: 'Error', description: err?.message || 'Failed to update' }),
  });

  const deleteRoute = useMutation<{ success?: boolean }, Error, number>({
    mutationFn: async (id: number) => {
      const res = await fetch(`${apiBase}/routes/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || 'Failed to delete route');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['routes'] });
      toast({ title: 'Route deleted', description: 'The route was removed.' });
    },
    onError: (err: any) => toast({ title: 'Error', description: err?.message || 'Failed to delete' }),
  });

  // Dialog form state
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<RouteItem | null>(null);
  const [form, setForm] = useState<Partial<RouteItem>>({ origin: '', destination: '', duration: '', price: undefined, schedule: '' });

  // Delete confirmation state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<RouteItem | null>(null);

  // Derived loading states (casted for TypeScript compatibility with current react-query types)
  const creating = (createRoute as any)?.isLoading ?? false;
  const updating = (updateRoute as any)?.isLoading ?? false;
  const deleting = (deleteRoute as any)?.isLoading ?? false;

  // Form validation (extracted to reusable hook)
  import('./../../hooks/useFormValidation');


  const { errors, validate, clearField, reset } = useFormValidation<Partial<RouteItem>>();

  const openCreate = () => {
    reset();
    setEditing(null);
    setForm({ origin: '', destination: '', duration: '', price: undefined, schedule: '' });
    setOpen(true);
  };

  const openEdit = (r: RouteItem) => {
    reset();
    setEditing(r);
    setForm({ origin: r.origin, destination: r.destination, duration: r.duration ?? '', price: r.price ?? undefined, schedule: r.schedule ?? '' });
    setOpen(true);
  };

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    const { valid, errors: vErrors } = validate(
      {
        origin: (v) => (!v || !String(v).trim() ? 'Origin is required' : undefined),
        destination: (v) => (!v || !String(v).trim() ? 'Destination is required' : undefined),
        price: (v) => {
          if (v === undefined || v === null) return undefined;
          const n = Number(v);
          if (Number.isNaN(n) || n < 0) return 'Price must be a non-negative number';
          return undefined;
        },

      },
      form as Partial<RouteItem>,
    );

    if (!valid) {
      toast({ title: 'Invalid input', description: Object.values(vErrors).filter(Boolean).join('; ') });
      return;
    }

    try {
      if (editing) {
        await updateRoute.mutateAsync({ id: editing.id, payload: form });
      } else {
        await createRoute.mutateAsync(form);
      }
      setOpen(false);
    } catch (err) {
      // errors handled by mutation onError
    }
  };

  const confirmDelete = (r: RouteItem) => {
    setDeleteTarget(r);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRoute.mutateAsync(deleteTarget.id);
    } finally {
      setConfirmOpen(false);
      setDeleteTarget(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Routes</h2>
          <p className="text-muted-foreground">Manage routes for the service.</p>
        </div>
        <div>
          <Button onClick={openCreate}>New Route</Button>
        </div>
      </div>

      <div className="bg-card rounded-md p-4">
        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Origin</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {routes.map((r: RouteItem) => (
                <TableRow key={r.id}>
                  <TableCell>{r.origin}</TableCell>
                  <TableCell>{r.destination}</TableCell>
                  <TableCell>{r.duration ?? '—'}</TableCell>
                  <TableCell>{r.price ?? '—'}</TableCell>
                  <TableCell>{r.schedule ?? '—'}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEdit(r)}>
                        Edit
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => confirmDelete(r)}>
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger />
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Route' : 'Create Route'}</DialogTitle>
            <DialogDescription>{editing ? 'Update route details' : 'Create a new route'}</DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="space-y-4 mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <Input
                  placeholder="Origin"
                  value={form.origin || ''}
                  onChange={(e) => {
                    setForm({ ...form, origin: e.target.value });
                    clearField('origin');
                  }}
                  required
                />
                {errors.origin && <p className="text-sm text-destructive mt-1">{errors.origin}</p>}
              </div>

              <div>
                <Input
                  placeholder="Destination"
                  value={form.destination || ''}
                  onChange={(e) => {
                    setForm({ ...form, destination: e.target.value });
                    clearField('destination');
                  }}
                  required
                />
                {errors.destination && <p className="text-sm text-destructive mt-1">{errors.destination}</p>}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Input placeholder="Duration" value={form.duration || ''} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
              <div>
                <Input
                  placeholder="Price"
                  type="number"
                  min={0}
                  value={form.price ?? ''}
                  onChange={(e) => {
                    setForm({ ...form, price: e.target.value ? Number(e.target.value) : undefined });
                    clearField('price');
                  }}
                />
                {errors.price && <p className="text-sm text-destructive mt-1">{errors.price}</p>}
              </div>
              <Input placeholder="Schedule" value={form.schedule || ''} onChange={(e) => setForm({ ...form, schedule: e.target.value })} />
            </div>

            <DialogFooter className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={creating || updating}>
                {editing ? 'Save' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog (styled) */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>Are you sure you want to delete this route? This action cannot be undone.</DialogDescription>
          </DialogHeader>

          <div className="mt-4">
            <p className="text-sm text-muted-foreground">{deleteTarget ? `${deleteTarget.origin} → ${deleteTarget.destination}` : ''}</p>
          </div>

          <DialogFooter className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setConfirmOpen(false)} disabled={deleting}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleConfirmDelete} disabled={deleting}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default RoutesAdmin;