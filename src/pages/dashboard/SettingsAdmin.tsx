import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiBase } from '@/config';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';

const fetchSettings = async () => {
  const res = await fetch(`${apiBase}/settings`);
  if (!res.ok) throw new Error('Failed to fetch settings');
  return res.json();
};

const SettingsAdmin = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { token } = useAuth();

  const { data: settings = [], isLoading } = useQuery({ 
    queryKey: ['settings'], 
    queryFn: async () => {
      const res = await fetch(`${apiBase}/settings`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) throw new Error('Failed to fetch settings');
      return res.json();
    }
  });

  const upsertSetting = useMutation({
    mutationFn: async (payload: { key: string; value: string }) => {
      const res = await fetch(`${apiBase}/settings`, { 
        method: 'POST', 
        headers: { 
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }, 
        body: JSON.stringify(payload) 
      });
      if (!res.ok) throw new Error('Failed to save');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast({ title: 'Settings saved' });
    },
    onError: (err: any) => toast({ title: 'Error', description: err?.message || 'Failed to save' }),
  });

  const deleteSetting = useMutation({
    mutationFn: async (key: string) => {
      const res = await fetch(`${apiBase}/settings/${encodeURIComponent(key)}`, { 
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) throw new Error('Failed to delete');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast({ title: 'Setting removed' });
    },
    onError: (err: any) => toast({ title: 'Error', description: err?.message || 'Failed to delete' }),
  });

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<{ key: string; value: string } | null>(null);
  const [form, setForm] = useState<{ key: string; value: string }>({ key: '', value: '' });

  const openCreate = () => {
    setEditing(null);
    setForm({ key: '', value: '' });
    setOpen(true);
  };

  const openEdit = (s: any) => {
    setEditing(s);
    setForm({ key: s.key, value: s.value });
    setOpen(true);
  };

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    await upsertSetting.mutateAsync(form);
    setOpen(false);
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Settings</h2>
          <p className="text-muted-foreground">Application settings.</p>
        </div>
        <div>
          <Button onClick={openCreate}>New Setting</Button>
        </div>
      </div>

      <div className="bg-card rounded-md p-4">
        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Key</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {settings.map((s: any) => (
                <TableRow key={s.key}>
                  <TableCell>{s.key}</TableCell>
                  <TableCell>{s.value}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEdit(s)}>Edit</Button>
                      <Button size="sm" variant="destructive" onClick={() => deleteSetting.mutateAsync(s.key)}>Delete</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Setting' : 'Create Setting'}</DialogTitle>
            <DialogDescription>{editing ? 'Edit a value' : 'Create a new setting key'}</DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="space-y-4 mt-4">
            <div>
              <Input placeholder="Key" value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })} required />
            </div>
            <div>
              <Input placeholder="Value" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} required />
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
    </DashboardLayout>
  );
};

export default SettingsAdmin;
