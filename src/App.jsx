import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import ErrorBoundary from './components/common/ErrorBoundary';
import Layout from './components/layout/Layout';
import { ToastProvider } from './hooks/useToast';
import { AuthProvider } from './admin/context/AuthContext';
import { OwnerRoute, ProtectedRoute } from './admin/components/ProtectedRoute';
import AdminLayout from './admin/components/AdminLayout';

// Public pages
const Home = lazy(() => import('./pages/Home'));
const Fleet = lazy(() => import('./pages/Fleet'));
const FleetDetail = lazy(() => import('./pages/FleetDetail'));
const Services = lazy(() => import('./pages/Services'));
const Tracking = lazy(() => import('./pages/Tracking'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Booking = lazy(() => import('./pages/Booking'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Admin pages
const AdminLogin = lazy(() => import('./admin/pages/Login'));
const ResetPassword = lazy(() => import('./admin/pages/ResetPassword'));
const AdminDashboard = lazy(() => import('./admin/pages/Dashboard'));
const AdminBookings = lazy(() => import('./admin/pages/Bookings'));
const AdminBookingDetail = lazy(() => import('./admin/pages/BookingDetail'));
const AdminQuotes = lazy(() => import('./admin/pages/Quotes'));
const AdminTrucks = lazy(() => import('./admin/pages/Trucks'));
const AdminDrivers = lazy(() => import('./admin/pages/Drivers'));
const AdminShipments = lazy(() => import('./admin/pages/Shipments'));
const AdminCustomers = lazy(() => import('./admin/pages/Customers'));
const AdminPricing = lazy(() => import('./admin/pages/Pricing'));
const AdminPayments = lazy(() => import('./admin/pages/Payments'));
const AdminReports = lazy(() => import('./admin/pages/Reports'));
const AdminSettings = lazy(() => import('./admin/pages/Settings'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

function PageLoader() {
  return (
    <div className="container-app py-16 flex items-center justify-center">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-amber" />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <ToastProvider>
              <Toaster position="top-right" />
              <BrowserRouter>
                <ScrollToTop />
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    {/* Admin Auth */}
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route path="/admin/reset-password" element={<ResetPassword />} />

                    {/* Protected Admin Dashboard */}
                    <Route element={<ProtectedRoute />}>
                      <Route path="/admin" element={<AdminLayout />}>
                        <Route index element={<AdminDashboard />} />
                        <Route path="bookings" element={<AdminBookings />} />
                        <Route path="bookings/:id" element={<AdminBookingDetail />} />
                        <Route path="quotes" element={<AdminQuotes />} />
                        <Route path="trucks" element={<AdminTrucks />} />
                        <Route path="drivers" element={<AdminDrivers />} />
                        <Route path="shipments" element={<AdminShipments />} />
                        <Route path="customers" element={<AdminCustomers />} />
                        <Route path="payments" element={<AdminPayments />} />

                        {/* Owner-Only Routes */}
                        <Route element={<OwnerRoute />}>
                          <Route path="pricing" element={<AdminPricing />} />
                          <Route path="reports" element={<AdminReports />} />
                          <Route path="settings" element={<AdminSettings />} />
                        </Route>
                      </Route>
                    </Route>

                    {/* Public Customer Website */}
                    <Route
                      path="/*"
                      element={
                        <Layout>
                          <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/fleet" element={<Fleet />} />
                            <Route path="/fleet/:id" element={<FleetDetail />} />
                            <Route path="/services" element={<Services />} />
                            <Route path="/track" element={<Tracking />} />
                            <Route path="/about" element={<About />} />
                            <Route path="/contact" element={<Contact />} />
                            <Route path="/book" element={<Booking />} />
                            <Route path="*" element={<NotFound />} />
                          </Routes>
                        </Layout>
                      }
                    />
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </ToastProvider>
          </AuthProvider>
        </QueryClientProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}
