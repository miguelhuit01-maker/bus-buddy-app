import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ErrorBoundary from "@/components/ErrorBoundary";
import Index from "./pages/Index";
import RoutesPage from "./pages/Routes";
import TicketsPage from "./pages/Tickets";
import Dashboard from "./pages/Dashboard";
import RoutesAdmin from "./pages/dashboard/RoutesAdmin";
import BusesAdmin from "./pages/dashboard/BusesAdmin";
import BookingsAdmin from "./pages/dashboard/BookingsAdmin";
import CustomersAdmin from "./pages/dashboard/CustomersAdmin";
import SettingsAdmin from "./pages/dashboard/SettingsAdmin";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import BookPage from "./pages/Book";
import Forbidden from "./pages/Forbidden";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./pages/NotFound";
import UserDashboard from "./pages/UserDashboard";
import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import RefundPolicy from "./pages/RefundPolicy";
import CookiePolicy from "./pages/CookiePolicy";
import HelpCenter from "./pages/HelpCenter";
import About from "./pages/About";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/routes" element={<RoutesPage />} />
            <Route path="/tickets" element={<TicketsPage />} />
            {/* Protected admin routes */}
            <Route path="/dashboard" element={<ProtectedRoute requiredRole="ADMIN"><Dashboard /></ProtectedRoute>} />
            <Route path="/dashboard/routes" element={<ProtectedRoute requiredRole="ADMIN"><RoutesAdmin /></ProtectedRoute>} />
            <Route path="/dashboard/buses" element={<ProtectedRoute requiredRole="ADMIN"><BusesAdmin /></ProtectedRoute>} />
            <Route path="/dashboard/bookings" element={<ProtectedRoute requiredRole="ADMIN"><BookingsAdmin /></ProtectedRoute>} />
            <Route path="/dashboard/customers" element={<ProtectedRoute requiredRole="ADMIN"><CustomersAdmin /></ProtectedRoute>} />
            <Route path="/dashboard/settings" element={<ProtectedRoute requiredRole="ADMIN"><SettingsAdmin /></ProtectedRoute>} />

            {/* Auth & Booking placeholders (local backend available) */}
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/book" element={<ProtectedRoute><BookPage /></ProtectedRoute>} />
            <Route path="/user-dashboard" element={<ProtectedRoute requiredRole="USER"><UserDashboard /></ProtectedRoute>} />

            {/* Policy and Information Pages */}
            <Route path="/terms-of-service" element={<TermsOfService />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/refund-policy" element={<RefundPolicy />} />
            <Route path="/cookie-policy" element={<CookiePolicy />} />
            <Route path="/help-center" element={<HelpCenter />} />
            <Route path="/about" element={<About />} />

            {/* 403 Forbidden */}
            <Route path="/403" element={<Forbidden />} />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
