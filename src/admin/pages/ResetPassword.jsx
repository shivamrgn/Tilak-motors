import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { adminAxios } from '../services/adminApi';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await adminAxios.post('/admin/auth/reset-password', {
        token,
        newPassword,
      });
      toast.success('Password reset! Please sign in.');
      navigate('/admin/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-card p-6 sm:p-8 space-y-5">
        <h1 className="font-heading text-2xl font-bold text-navy">
          Reset Admin Password
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">
              New Password (min 8 chars, 1 uppercase, 1 number)
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !token}
            className="w-full rounded-xl bg-amber py-3 text-sm font-bold text-navy hover:bg-amber-400 disabled:opacity-60"
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
        <Link to="/admin/login" className="block text-center text-xs font-semibold text-navy">
          Back to Login
        </Link>
      </div>
    </div>
  );
}
