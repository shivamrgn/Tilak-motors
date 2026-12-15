import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Truck, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { adminAxios } from '../services/adminApi';
import siteConfig from '../../config/site';

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (forgotMode) {
        await adminAxios.post('/admin/auth/forgot-password', { email }).catch(() => {});
        toast.success('If an account exists, a reset link has been sent.');
        setForgotMode(false);
      } else {
        await login(email, password);
        toast.success('Welcome back!');
        navigate('/admin');
      }
    } catch (err) {
      toast.error(err.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-card p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-amber">
            <Truck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            {siteConfig.businessName} Admin
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {forgotMode
              ? 'Enter your email to receive a password reset link'
              : 'Sign in to manage fleet, bookings, quotes & shipments'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-navy mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@tilakmotors.example"
                className="w-full rounded-xl border border-slate-200 bg-surface pl-9 pr-3 py-2.5 text-sm text-navy focus:bg-white focus:border-navy focus:outline-none"
              />
            </div>
          </div>

          {!forgotMode && (
            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-navy mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-surface pl-9 pr-3 py-2.5 text-sm text-navy focus:bg-white focus:border-navy focus:outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-amber py-3 text-sm font-bold text-navy hover:bg-amber-400 transition-colors disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : forgotMode
                ? 'Send Reset Link'
                : 'Sign In'}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setForgotMode((p) => !p)}
            className="font-semibold text-navy hover:text-amber-700"
          >
            {forgotMode ? 'Back to Sign In' : 'Forgot password?'}
          </button>
          <Link to="/" className="text-slate-500 hover:text-navy">
            Public Website →
          </Link>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-[11px] text-slate-600 space-y-1">
          <p className="font-bold text-navy">Default Seed Credentials:</p>
          <p>Owner: admin@tilakmotors.example / ChangeMe@123</p>
          <p>Staff: staff@tilakmotors.example / Staff@1234</p>
        </div>
      </div>
    </div>
  );
}
