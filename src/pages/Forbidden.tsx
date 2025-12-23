import React from 'react';
import DashboardLayout from '@/components/DashboardLayout';

const Forbidden = () => {
  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto text-center py-20">
        <h1 className="text-4xl font-extrabold text-foreground mb-4">403 — Forbidden</h1>
        <p className="text-muted-foreground mb-6">You do not have permission to view this page.</p>
        <p className="text-sm text-muted-foreground">If you believe this is an error, contact an administrator.</p>
      </div>
    </DashboardLayout>
  );
};

export default Forbidden;
