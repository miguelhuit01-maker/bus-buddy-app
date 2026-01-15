import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bus, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    // Only show Home if not logged in
    ...(!user ? [{ name: 'Home', path: '/' }] : []),
    // Dashboard link for users and admins (first)
    ...(user && user.role === 'ADMIN'
      ? [{ name: 'Dashboard', path: '/dashboard' }]
      : user
        ? [{ name: 'Dashboard', path: '/user-dashboard' }]
        : []),
    { name: 'Routes', path: '/routes' },
    // Only show My Tickets if logged in
    ...(user ? [{ name: 'My Tickets', path: '/tickets' }] : []),
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo (not clickable) */}
          <div className="flex items-center gap-3 group cursor-default select-none">
            <div className="w-10 h-10 rounded-xl border-2 border-primary/30 bg-card flex items-center justify-center group-hover:border-primary transition-colors">
              <Bus className="w-5 h-5 text-primary" />
            </div>
            <div className="flex flex-col items-start">
              <span className="text-xl font-bold text-foreground">BusGo</span>
              <span className="text-sm font-medium text-foreground">Catanduanes</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                  location.pathname === link.path
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <span className="px-3 py-2 text-base font-medium text-foreground cursor-default select-none">{user.name || user.email}</span>
                <Button size="sm" onClick={() => { logout(); navigate('/'); }}>Logout</Button>
              </>
            ) : (
              <>
                <Link to="/signin"><Button variant="ghost" size="sm">Sign In</Button></Link>
                <Link to="/book"><Button size="sm">Book Now</Button></Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-border animate-fade-in">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "px-4 py-3 rounded-lg text-base font-medium transition-colors",
                    location.pathname === link.path
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  {link.name}
                </Link>
              ))}
              <div className="flex gap-3 mt-4 px-4">
                {user ? (
                  <>
                    <Button variant="outline" className="flex-1 w-full" onClick={() => { navigate('/dashboard'); setIsOpen(false); }}>Dashboard</Button>
                    <Button className="flex-1 w-full" onClick={() => { logout(); navigate('/'); setIsOpen(false); }}>Logout</Button>
                  </>
                ) : (
                  <>
                    <Link to="/signin" className="flex-1"><Button variant="outline" className="w-full">Sign In</Button></Link>
                    <Link to="/book" className="flex-1"><Button className="w-full">Book Now</Button></Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
