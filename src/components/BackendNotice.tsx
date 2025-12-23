import { hasBackend } from '@/config';

const BackendNotice = () => {
  if (hasBackend) return null;
  return (
    <div className="mb-4 p-3 rounded-md bg-destructive/5 text-destructive text-sm">
      No backend is configured. Toggle <code>VITE_HAS_BACKEND=true</code> in your `.env` to enable real auth and bookings.
    </div>
  );
};

export default BackendNotice;
