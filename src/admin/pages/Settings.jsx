import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  createUserApi,
  fetchAuditLogs,
  fetchSettings,
  fetchUsers,
  saveSettingsApi,
  toggleUserActiveApi,
} from '../services/adminDataService';
import { formatDateTime } from '../../utils/formatters';

export default function AdminSettings() {
  const queryClient = useQueryClient();
  const { data: settings } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: fetchSettings,
  });
  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: fetchUsers,
  });
  const { data: auditLogs = [] } = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: fetchAuditLogs,
  });

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'staff',
  });

  const saveSettingsMut = useMutation({
    mutationFn: saveSettingsApi,
    onSuccess: () => {
      toast.success('Settings saved');
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
    },
  });

  const createUserMut = useMutation({
    mutationFn: createUserApi,
    onSuccess: () => {
      toast.success('Staff/Admin user created');
      setNewUser({ name: '', email: '', password: '', role: 'staff' });
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err) => toast.error(err.message || 'Failed to create user'),
  });

  const toggleUserMut = useMutation({
    mutationFn: ({ id, isActive }) => toggleUserActiveApi(id, isActive),
    onSuccess: () => {
      toast.success('User status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-navy">
          Settings &amp; User Management (Owner Only)
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Business profile, notification toggles, staff accounts, and audit logs.
        </p>
      </div>

      {/* Business Profile */}
      {settings && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            saveSettingsMut.mutate({
              businessName: fd.get('businessName'),
              phone: fd.get('phone'),
              whatsapp: fd.get('whatsapp'),
              email: fd.get('email'),
              gstNumber: fd.get('gstNumber'),
            });
          }}
          className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4"
        >
          <h2 className="font-heading text-lg font-bold text-navy">
            Business Profile
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <input
              name="businessName"
              defaultValue={settings.businessName}
              placeholder="Business Name"
              className="rounded-xl border border-slate-200 px-3 py-2"
            />
            <input
              name="phone"
              defaultValue={settings.phone}
              placeholder="Phone"
              className="rounded-xl border border-slate-200 px-3 py-2"
            />
            <input
              name="whatsapp"
              defaultValue={settings.whatsapp}
              placeholder="WhatsApp"
              className="rounded-xl border border-slate-200 px-3 py-2"
            />
            <input
              name="email"
              defaultValue={settings.email}
              placeholder="Email"
              className="rounded-xl border border-slate-200 px-3 py-2"
            />
            <input
              name="gstNumber"
              defaultValue={settings.gstNumber}
              placeholder="GST Number"
              className="rounded-xl border border-slate-200 px-3 py-2"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-navy px-5 py-2 text-xs font-bold text-white"
          >
            Save Profile
          </button>
        </form>
      )}

      {/* User Management */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="font-heading text-lg font-bold text-navy">
          Users &amp; Staff Accounts
        </h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createUserMut.mutate(newUser);
          }}
          className="grid grid-cols-1 sm:grid-cols-5 gap-2.5"
        >
          <input
            required
            placeholder="Name"
            value={newUser.name}
            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            required
            type="password"
            placeholder="Temp Password"
            value={newUser.password}
            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <select
            value={newUser.role}
            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="staff">Staff</option>
            <option value="admin">Owner/Admin</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-amber px-4 py-2 text-xs font-bold text-navy"
          >
            Create User
          </button>
        </form>

        <div className="divide-y divide-slate-100 text-sm">
          {users.map((u) => (
            <div key={u._id} className="py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-navy">
                  {u.name} <span className="text-xs text-slate-400">({u.role})</span>
                </p>
                <p className="text-xs text-slate-500">{u.email}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  toggleUserMut.mutate({ id: u._id, isActive: !u.isActive })
                }
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  u.isActive
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-danger'
                }`}
              >
                {u.isActive ? 'Active' : 'Disabled'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Audit Log Viewer */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
        <h2 className="font-heading text-lg font-bold text-navy">
          Activity Audit Log
        </h2>
        <div className="divide-y divide-slate-100 text-xs">
          {auditLogs.map((log) => (
            <div key={log._id} className="py-2 flex flex-wrap justify-between gap-2">
              <span>
                <strong className="text-navy">{log.userEmail}</strong> performed{' '}
                <span className="font-mono font-semibold text-amber-700">
                  {log.action}
                </span>{' '}
                on {log.entity} ({log.entityId})
              </span>
              <span className="text-slate-400">{formatDateTime(log.at)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
