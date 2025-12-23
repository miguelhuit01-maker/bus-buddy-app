import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import BackendNotice from '@/components/BackendNotice';

const SignUp = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    setError(null);
    try {
      await register(email, password, name);
      navigate('/');
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-24">
        <div className="max-w-xl mx-auto bg-card rounded-xl p-8 shadow-md">
          <h1 className="text-2xl font-bold text-foreground mb-4">Sign Up</h1>
          <p className="text-sm text-muted-foreground mb-6">Create an account to save bookings and manage tickets.</p>

          <div className="grid gap-3">
            <BackendNotice />
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
            <Input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" />
            {error && <div className="text-destructive text-sm">{error}</div>}
            <div className="flex gap-3">
              <Button onClick={() => navigate(-1)}>Go Back</Button>
              <Button variant="accent" onClick={handleRegister}>Create account</Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SignUp;
