import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api';
import toast from 'react-hot-toast';
import { Lock, Shield } from 'lucide-react';
import { format } from 'date-fns';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user } = useAuth();
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  const handlePw = e => setPwForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const changePassword = async e => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) { toast.error('Passwords do not match'); return; }
    if (pwForm.newPassword.length < 8) { toast.error('Minimum 8 characters'); return; }
    setLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const avatar = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="page-enter profile-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile</h1>
          <p className="page-sub">Manage your account settings</p>
        </div>
      </div>

      <div className="profile-grid">
        {/* Account info */}
        <div className="card profile-info-card">
          <div className="profile-avatar-row">
            <div className="avatar avatar-lg">{avatar}</div>
            <div>
              <h2 className="profile-name">{user?.name}</h2>
              <p className="profile-email">{user?.email}</p>
            </div>
          </div>

          <div className="profile-details">
            <div className="profile-detail-item">
              <span className="meta-label">Role</span>
              <span className="profile-role-badge" data-role={user?.role}>
                <Shield size={12} /> {user?.role}
              </span>
            </div>
            <div className="profile-detail-item">
              <span className="meta-label">Member Since</span>
              <span className="meta-val">{user?.createdAt ? format(new Date(user.createdAt), 'MMMM d, yyyy') : '—'}</span>
            </div>
            {user?.lastLogin && (
              <div className="profile-detail-item">
                <span className="meta-label">Last Login</span>
                <span className="meta-val">{format(new Date(user.lastLogin), 'MMM d, yyyy HH:mm')}</span>
              </div>
            )}
            <div className="profile-detail-item">
              <span className="meta-label">Account Status</span>
              <span className="status-dot status-active">Active</span>
            </div>
          </div>
        </div>

        {/* Change password */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ padding: 8, background: 'var(--accent-glow)', borderRadius: 'var(--radius-sm)', color: 'var(--accent)' }}>
              <Lock size={16} />
            </div>
            <h3 className="section-title">Change Password</h3>
          </div>
          <form onSubmit={changePassword} className="modal-form">
            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password" name="currentPassword"
                value={pwForm.currentPassword} onChange={handlePw}
                placeholder="••••••••" required
              />
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input
                type="password" name="newPassword"
                value={pwForm.newPassword} onChange={handlePw}
                placeholder="Min. 8 characters" required minLength={8}
              />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password" name="confirm"
                value={pwForm.confirm} onChange={handlePw}
                placeholder="Repeat new password" required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={loading}>
              {loading ? <span className="spinner" /> : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
