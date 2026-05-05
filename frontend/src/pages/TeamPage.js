import React, { useState, useEffect } from 'react';
import { teamAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Users, Shield, UserX } from 'lucide-react';
import './TeamPage.css';

export default function TeamPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    teamAPI.getAll()
      .then(r => setMembers(r.data.data))
      .catch(() => toast.error('Failed to load team'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const changeRole = async (id, role) => {
    try {
      await teamAPI.changeRole(id, role);
      toast.success('Role updated');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const deactivate = async (id, name) => {
    if (!window.confirm(`Deactivate ${name}?`)) return;
    try {
      await teamAPI.deactivate(id);
      toast.success(`${name} deactivated`);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1 className="page-title">Team</h1>
          <p className="page-sub">{members.length} member{members.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {loading ? (
        <div className="page-loading"><div className="spinner" style={{ width: 32, height: 32 }} /></div>
      ) : members.length === 0 ? (
        <div className="empty-state"><Users size={40} /><h3>No team members</h3></div>
      ) : (
        <div className="card team-table-wrap">
          <table className="team-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Email</th>
                <th>Role</th>
                <th>Tasks Assigned</th>
                <th>Tasks Done</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.map(m => (
                <tr key={m._id} className={!m.isActive ? 'row-inactive' : ''}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar">{m.name?.slice(0, 2).toUpperCase()}</div>
                      <span className="member-name">{m.name}</span>
                      {m._id === user._id && <span className="you-badge">You</span>}
                    </div>
                  </td>
                  <td className="team-email">{m.email}</td>
                  <td>
                    {m._id === user._id ? (
                      <span className="role-badge role-badge-admin">admin</span>
                    ) : (
                      <select
                        value={m.role}
                        onChange={e => changeRole(m._id, e.target.value)}
                        className="role-select"
                        disabled={!m.isActive}
                      >
                        <option value="member">member</option>
                        <option value="admin">admin</option>
                      </select>
                    )}
                  </td>
                  <td className="team-stat">{m.tasksAssigned}</td>
                  <td className="team-stat">{m.tasksCompleted}</td>
                  <td>
                    <span className={`status-dot ${m.isActive ? 'status-active' : 'status-inactive'}`}>
                      {m.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    {m._id !== user._id && m.isActive && (
                      <button
                        className="btn btn-icon btn-danger"
                        onClick={() => deactivate(m._id, m.name)}
                        title="Deactivate"
                      >
                        <UserX size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
