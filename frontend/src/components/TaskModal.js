import React, { useState, useEffect } from 'react';
import { tasksAPI, projectsAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';
import '../components/Modal.css';

export default function TaskModal({ task, projectId, members, onClose, onSaved }) {
  const { isAdmin, user } = useAuth();
  const isEdit = task && task._id;

  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    project: projectId || task?.project?._id || task?.project || '',
    assignee: task?.assignee?._id || task?.assignee || '',
    status: task?.status || 'todo',
    priority: task?.priority || 'medium',
    dueDate: task?.dueDate ? task.dueDate.slice(0, 10) : '',
    tags: task?.tags?.join(', ') || '',
  });
  const [projects, setProjects] = useState([]);
  const [projectMembers, setProjectMembers] = useState(members || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!projectId) {
      projectsAPI.getAll().then(r => setProjects(r.data.data)).catch(() => {});
    }
  }, [projectId]);

  useEffect(() => {
    if (form.project && !projectId) {
      projectsAPI.getOne(form.project)
        .then(r => setProjectMembers(r.data.data.project.members || []))
        .catch(() => {});
    }
  }, [form.project, projectId]);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        assignee: form.assignee || undefined,
        dueDate: form.dueDate || undefined,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };
      if (isEdit) {
        await tasksAPI.update(task._id, payload);
        toast.success('Task updated');
      } else {
        await tasksAPI.create(payload);
        toast.success('Task created');
      }
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  const canEditAll = isAdmin || !isEdit;

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? 'Edit Task' : 'New Task'}</h2>
          <button className="btn btn-icon btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="modal-form">
          {canEditAll && (
            <div className="form-group">
              <label>Title *</label>
              <input name="title" value={form.title} onChange={handle} placeholder="Task title" required />
            </div>
          )}
          {!canEditAll && (
            <div className="form-group">
              <label>Title</label>
              <div style={{ padding: '10px 14px', background: 'var(--bg-3)', borderRadius: 'var(--radius-sm)', fontSize: 14, color: 'var(--text)' }}>
                {form.title}
              </div>
            </div>
          )}
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handle} rows={3} placeholder="Add more details..." style={{ resize: 'vertical' }} />
          </div>
          {!projectId && (
            <div className="form-group">
              <label>Project *</label>
              <select name="project" value={form.project} onChange={handle} required disabled={!!isEdit}>
                <option value="">Select project...</option>
                {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
          )}
          <div className="form-row">
            <div className="form-group">
              <label>Status</label>
              <select name="status" value={form.status} onChange={handle}>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="in-review">In Review</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select name="priority" value={form.priority} onChange={handle} disabled={!canEditAll}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Assignee</label>
              <select name="assignee" value={form.assignee} onChange={handle} disabled={!canEditAll}>
                <option value="">Unassigned</option>
                {projectMembers.map(m => (
                  <option key={m.user?._id || m.user} value={m.user?._id || m.user}>
                    {m.user?.name || m.user}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input type="date" name="dueDate" value={form.dueDate} onChange={handle} disabled={!canEditAll} />
            </div>
          </div>
          {canEditAll && (
            <div className="form-group">
              <label>Tags (comma separated)</label>
              <input name="tags" value={form.tags} onChange={handle} placeholder="e.g. frontend, bug, urgent" />
            </div>
          )}
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : isEdit ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
