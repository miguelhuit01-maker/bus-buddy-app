import React from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiBase } from '@/config';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const CustomersAdmin = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { token } = useAuth();
  const navigate = useNavigate();

  const fetchCustomers = async () => {
    const res = await fetch(`${apiBase}/customers`, { headers: token ? { Authorization: `Bearer ${token}` } : undefined });
    if (!res.ok) {
      if (res.status === 401) throw new Error('Unauthorized');
      throw new Error('Failed to fetch customers');
    }
    return res.json();
  };

  const { data: customers = [], isLoading } = useQuery({ queryKey: ['customers'], queryFn: fetchCustomers, retry: (failureCount, error: any) => error?.message !== 'Unauthorized', onError: (err: any) => {
    if (err?.message === 'Unauthorized') {
      toast({ title: 'Unauthorized', description: 'Please sign in as an admin' });
      navigate('/signin');
    }
  } });

  const updateCustomer = useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: any }) => {
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`${apiBase}/customers/${id}`, { method: 'PATCH', headers, body: JSON.stringify(payload) });
      if (!res.ok) {
        if (res.status === 401) throw new Error('Unauthorized');
        throw new Error('Failed to update');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast({ title: 'Customer updated' });
    },
    onError: (err: any) => {
      if (err?.message === 'Unauthorized') {
        toast({ title: 'Unauthorized', description: 'Please sign in as an admin' });
        navigate('/signin');
        return;
      }
      toast({ title: 'Error', description: err?.message || 'Failed to update' });
    },
  });

  const deleteCustomer = useMutation({
    mutationFn: async (id: number) => {
      const headers: any = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`${apiBase}/customers/${id}`, { method: 'DELETE', headers });
      if (!res.ok) {
        if (res.status === 401) throw new Error('Unauthorized');
        throw new Error('Failed to delete');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast({ title: 'Customer removed' });
    },
    onError: (err: any) => {
      if (err?.message === 'Unauthorized') {
        toast({ title: 'Unauthorized', description: 'Please sign in as an admin' });
        navigate('/signin');
        return;
      }
      toast({ title: 'Error', description: err?.message || 'Failed to delete' });
    },
  });

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Customers</h2>
          <p className="text-muted-foreground">Manage users and roles.</p>
        </div>
      </div>

      <div className="bg-card rounded-md p-4">
        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((c: any) => (
                <TableRow key={c.id}>
                  <TableCell>{c.email}</TableCell>
                  <TableCell>{c.name}</TableCell>
                  <TableCell>{c.role}</TableCell>
                  <TableCell>{new Date(c.createdAt).toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {c.role !== 'ADMIN' ? (
                        <Button size="sm" variant="outline" onClick={() => updateCustomer.mutateAsync({ id: c.id, payload: { role: 'ADMIN' } })}>Make Admin</Button>
                      ) : (
                        <Button size="sm" variant="secondary" onClick={() => updateCustomer.mutateAsync({ id: c.id, payload: { role: 'USER' } })}>Revoke Admin</Button>
                      )}
                      <Button size="sm" variant="destructive" onClick={() => deleteCustomer.mutateAsync(c.id)}>Delete</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CustomersAdmin;