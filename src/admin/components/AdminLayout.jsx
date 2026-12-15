import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  FileText,
  Truck,
  Users,
  Navigation,
  UserSquare2,
  BadgeIndianRupee,
  CreditCard,
  BarChart3,
  Settings,
  Menu,
  X,
  Bell,
  Search,
  LogOut,
  KeyRound,
  ChevronDown,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import siteConfig from '../../config/site';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Bookings', to: '/admin/bookings', icon: ClipboardList },
  { label: 'Quotes', to: '/admin/quotes', icon: FileText },
  { label: 'Trucks', to: '/admin/trucks', icon: Truck },
  { label: 'Drivers', to: '/admin/drivers', icon: Users },
  { label: 'Shipments', to: '/admin/shipments', icon: Navigation },
  { label: 'Customers', to: '/admin/customers', icon: UserSquare2 },
  { label: 'Pricing', to: '/admin/pricing', icon: BadgeIndianRupee, ownerOnly: true },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard },
  { label: 'Reports', to: '/admin/reports', icon: BarChart3, ownerOnly: true },
  { label: 'Settings', to: '/admin/settings', icon: Settings, ownerOnly: true },
];

export default function AdminLayout() {
  const { user, isOwner, logout, changePassword } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showPwdModal, setShowPwdModal] = useState(
    Boolean(user?.mustChangePassword)
  );
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);

  const visibleNav = NAV_ITEMS.filter((item) => !item.ownerOnly || isOwner);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/admin/bookings?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/admin/login');
  };

  const handleChangePwd = async (e) => {
    e.preventDefault();
    setSavingPwd(true);
    try {
      await changePassword(currentPwd, newPwd);
      toast.success('Password updated successfully');
      setShowPwdModal(false);
      setCurrentPwd('');
      setNewPwd('');
    } catch (err) {
      toast.error(err.message || 'Could not update password');
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-navy/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-navy text-white flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
          <Link to="/admin" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber text-navy">
              <Truck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <span className="block font-heading text-base font-extrabold text-white">
                {siteConfig.businessName}
              </span>
              <span className="block text-[11px] text-amber font-semibold">
                Admin Panel
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Admin sidebar" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-amber text-navy font-bold shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 text-xs text-slate-400">
          <Link to="/" className="hover:text-amber transition-colors">
            ← View Public Website
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-md">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden shrink-0 rounded-xl border border-slate-200 p-2 text-navy hover:bg-slate-50"
            >
              <Menu className="h-5 w-5" />
            </button>
            <form onSubmit={handleSearch} className="relative flex-1 min-w-0">
              <Search
                className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, name, city..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-navy placeholder:text-slate-400 focus:bg-white focus:border-navy focus:outline-none"
              />
            </form>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative rounded-xl border border-slate-200 p-2 text-navy hover:bg-slate-50"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-amber" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl bg-white border border-slate-200 shadow-card p-3 z-40 text-xs space-y-2">
                  <p className="font-heading font-bold text-navy border-b border-slate-100 pb-1.5">
                    Alerts &amp; Reminders
                  </p>
                  <Link
                    to="/admin/trucks"
                    onClick={() => setNotifOpen(false)}
                    className="block rounded-lg p-2 hover:bg-slate-50 text-slate-700"
                  >
                    • Check trucks with expiring Insurance/Permit documents
                  </Link>
                  <Link
                    to="/admin/quotes"
                    onClick={() => setNotifOpen(false)}
                    className="block rounded-lg p-2 hover:bg-slate-50 text-slate-700"
                  >
                    • Review quotes expiring within 24 hours
                  </Link>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((p) => !p);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-2.5 py-1.5 hover:bg-slate-50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy text-amber text-xs font-bold">
                  {user?.name?.[0] || 'A'}
                </span>
                <div className="hidden sm:block text-left leading-tight">
                  <p className="text-xs font-bold text-navy">{user?.name}</p>
                  <p className="text-[10px] uppercase tracking-wide text-slate-500">
                    {user?.role === 'admin' ? 'Owner' : 'Staff'}
                  </p>
                </div>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white border border-slate-200 shadow-card p-1.5 z-40 text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPwdModal(true);
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-navy hover:bg-slate-50"
                  >
                    <KeyRound className="h-4 w-4 text-amber-600" />
                    <span>Change Password</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-danger hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>

      {/* Change Password Modal (forced on first login if mustChangePassword) */}
      {showPwdModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4"
        >
          <form
            onSubmit={handleChangePwd}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-card border border-slate-200 space-y-4"
          >
            <h2 className="font-heading text-lg font-bold text-navy">
              {user?.mustChangePassword
                ? 'Change Default Password Required'
                : 'Change Password'}
            </h2>
            {user?.mustChangePassword && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber/30 rounded-lg p-2.5">
                For security, please replace the default seed password before
                continuing.
              </p>
            )}
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                New Password (min 8 chars, 1 uppercase, 1 number)
              </label>
              <input
                type="password"
                required
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              {!user?.mustChangePassword && (
                <button
                  type="button"
                  onClick={() => setShowPwdModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-navy"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={savingPwd}
                className="rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-60"
              >
                {savingPwd ? 'Saving...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
