import { Bus, Facebook, Twitter, Instagram, Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-foreground text-primary-foreground">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <Bus className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">BusGo</span>
            </Link>
            <p className="text-primary-foreground/70 mb-4">
              Your trusted partner for comfortable and affordable bus travel across the country.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-10 h-10 rounded-lg bg-primary-foreground/10 hover:bg-primary/80 flex items-center justify-center transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-lg bg-primary-foreground/10 hover:bg-primary/80 flex items-center justify-center transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-lg bg-primary-foreground/10 hover:bg-primary/80 flex items-center justify-center transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
            <ul className="space-y-3">
              <li><Link to="/routes" className="text-primary-foreground/70 hover:text-primary transition-colors">Find Routes</Link></li>
              <li><Link to="/tickets" className="text-primary-foreground/70 hover:text-primary transition-colors">My Tickets</Link></li>
              <li><Link to="/dashboard" className="text-primary-foreground/70 hover:text-primary transition-colors">Dashboard</Link></li>
              <li><Link to="/help-center" className="text-primary-foreground/70 hover:text-primary transition-colors">Help Center</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Legal</h4>
            <ul className="space-y-3">
              <li><Link to="/terms-of-service" className="text-primary-foreground/70 hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link to="/privacy-policy" className="text-primary-foreground/70 hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link to="/refund-policy" className="text-primary-foreground/70 hover:text-primary transition-colors">Refund Policy</Link></li>
              <li><Link to="/cookie-policy" className="text-primary-foreground/70 hover:text-primary transition-colors">Cookie Policy</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-primary-foreground/70">
                <Mail className="w-5 h-5 text-primary" />
                support@busgo.ph
              </li>
              <li className="flex items-center gap-3 text-primary-foreground/70">
                <Phone className="w-5 h-5 text-primary" />
                +63 917 123 4567
              </li>
              <li className="flex items-start gap-3 text-primary-foreground/70">
                <MapPin className="w-5 h-5 text-primary flex-shrink-0" />
                Virac, Catanduanes, Philippines
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-12 pt-8 text-center text-primary-foreground/50">
          <p>&copy; {new Date().getFullYear()} BusGo. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
