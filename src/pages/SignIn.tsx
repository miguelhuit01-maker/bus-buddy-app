import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import BackendNotice from '@/components/BackendNotice';
import { useLocation } from 'react-router-dom';

const SignIn = () => {
    const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const [pendingRole, setPendingRole] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Always redirect to dashboard after login
  // const location = useLocation();
  // const from = (location.state as any)?.from?.pathname || '/dashboard';

  const handleLogin = async () => {
    setError(null);
    try {
      // login returns after user is set in context
      await login(email, password);
      // Get user from localStorage (set by AuthContext)
      const raw = localStorage.getItem('user');
      const loggedInUser = raw ? JSON.parse(raw) : null;
      if (loggedInUser?.role === 'ADMIN') {
        navigate('/dashboard');
      } else {
        navigate('/user-dashboard');
      }
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-24">
        <div className="max-w-xl mx-auto bg-card rounded-xl p-8 shadow-md">
          <h1 className="text-2xl font-bold text-foreground mb-4">Sign In</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Sign in to manage bookings and access protected features.
          </p>

          <form className="grid gap-3" onSubmit={e => { e.preventDefault(); handleLogin(); }}>
            <BackendNotice />
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
            <div style={{ position: 'relative' }}>
              <Input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                type={showPassword ? 'text' : 'password'}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  color: '#888'
                }}
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {error && <div className="text-destructive text-sm">{error}</div>}
            <div className="flex gap-3">
              <Button type="button" onClick={() => navigate(-1)}>Go Back</Button>
              <Button type="submit" variant="accent">Sign In</Button>
              <Button type="button" variant="outline" onClick={() => navigate('/signup')}>Create account</Button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SignIn;
