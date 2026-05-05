import React, { useState, useEffect } from 'react';
import { projectsAPI, teamAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

const COLORS = ['#7c6af7','#60a5fa','#4ade80','#fbbf24','#f87171','#fb923c','#c084fc','#34d399','#f472b6','#38bdf8'];

export default function ProjectModal({ project, onClose, onSaved }) {
  const { isAdmin } = useAuth();
  const [form, setForm] = useState({
    name: project?.name || '',
    description: project?.description || '',
    color: project?.color || '#7c6af7',
    status: project?.status || 'active',
    deadline: project?.deadline ? project.deadline.slice(0, 10) : '',
    memberIds: [],
  });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      teamAPI.getAll().then(r => setUsers(r.data.data)).catch(() => {});
    }
  }, [isAdmin]);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const toggleMember = id => {
    setForm(f => ({
      ...f,
      memberIds: f.memberIds.includes(id) ? f.memberIds.filter(x => x !== id) : [...f.memberIds, id],
    }));
  };

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, deadline: form.deadline || undefined };
      if (project) {
        await projectsAPI.update(project._id, payload);
        toast.success('Project updated');
      } else {
        await projectsAPI.create(payload);
        toast.success('Project created');
      }
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{project ? 'Edit Project' : 'New Project'}</h2>
          <button className="btn btn-icon btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="modal-form">
          <div className="form-group">
            <label>Project Name *</label>
            <input name="name" value={form.name} onChange={handle} placeholder="e.g. Marketing Campaign" required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handle} rows={3} placeholder="What is this project about?" style={{ resize: 'vertical' }} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Status</label>
              <select name="status" value={form.status} onChange={handle}>
                <option value="active">Active</option>
                <option value="on-hold">On Hold</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="form-group">
              <label>Deadline</label>
              <input type="date" name="deadline" value={form.deadline} onChange={handle} />
            </div>
          </div>
          <div className="form-group">
            <label>Color</label>
            <div className="color-picker">
              {COLORS.map(c => (
                <button
                  type="button" key={c}
                  className={`color-swatch ${form.color === c ? 'color-swatch-active' : ''}`}
                  style={{ background: c }}
                  onClick={() => setForm(f => ({ ...f, color: c }))}
                />
              ))}
            </div>
          </div>
          {!project && isAdmin && users.length > 0 && (
            <div className="form-group">
              <label>Add Members</label>
              <div className="member-picker">
                {users.map(u => (
                  <label key={u._id} className="member-option">
                    <input
                      type="checkbox"
                      checked={form.memberIds.includes(u._id)}
                      onChange={() => toggleMember(u._id)}
                    />
                    <div className="avatar" style={{ width: 28, height: 28, fontSize: 10 }}>
                      {u.name.slice(0, 2).toUpperCase()}
                    </div>
                    <span>{u.name}</span>
                    <span className="member-role">{u.role}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : project ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
