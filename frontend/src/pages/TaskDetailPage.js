import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { tasksAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { ArrowLeft, Send, Trash2, Edit2 } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import TaskModal from '../components/TaskModal';
import { format } from 'date-fns';
import './TaskDetailPage.css';

export default function TaskDetailPage() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  const load = useCallback(() => {
    tasksAPI.getOne(id)
      .then(r => setTask(r.data.data))
      .catch(() => { toast.error('Task not found'); navigate('/tasks'); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  useEffect(() => { load(); }, [load]);

  const submitComment = async e => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await tasksAPI.addComment(id, { text: comment.trim() });
      setComment('');
      load();
    } catch { toast.error('Failed to add comment'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await tasksAPI.delete(id);
      toast.success('Task deleted');
      navigate('/tasks');
    } catch { toast.error('Failed to delete task'); }
  };

  const handleStatusChange = async e => {
    try {
      await tasksAPI.update(id, { status: e.target.value });
      toast.success('Status updated');
      load();
    } catch { toast.error('Failed to update status'); }
  };

  if (loading) return <div className="page-loading"><div className="spinner" style={{ width: 32, height: 32 }} /></div>;
  if (!task) return null;

  const canEdit = isAdmin || task.createdBy?._id === user?._id;
  const canDelete = isAdmin || task.createdBy?._id === user?._id;
  const isAssignee = task.assignee?._id === user?._id;

  return (
    <div className="page-enter task-detail">
      {/* Header */}
      <div className="task-detail-header">
        <Link to="/tasks" className="back-btn"><ArrowLeft size={16} /> Tasks</Link>
        <div className="task-detail-actions">
          {(canEdit || isAssignee) && (
            <button className="btn btn-ghost btn-sm" onClick={() => setShowEdit(true)}>
              <Edit2 size={14} /> Edit
            </button>
          )}
          {canDelete && (
            <button className="btn btn-danger btn-sm" onClick={handleDelete}>
              <Trash2 size={14} /> Delete
            </button>
          )}
        </div>
      </div>

      <div className="task-detail-grid">
        {/* Main content */}
        <div className="task-main">
          <div className="card">
            <h1 className="task-detail-title">{task.title}</h1>
            {task.isOverdue && <span className="overdue-pill">Overdue</span>}

            {task.description && (
              <p className="task-detail-desc">{task.description}</p>
            )}

            {task.tags?.length > 0 && (
              <div className="task-tags">
                {task.tags.map(t => (
                  <span key={t} className="task-tag">{t}</span>
                ))}
              </div>
            )}

            {/* Status History */}
            {task.statusHistory?.length > 0 && (
              <div className="status-history">
                <h4 className="status-history-title">Activity</h4>
                {task.statusHistory.slice().reverse().map((h, i) => (
                  <div key={i} className="history-item">
                    <div className="history-dot" />
                    <span className="history-text">
                      Status changed {h.from ? `from <b>${h.from}</b>` : ''} to <b>{h.to}</b>
                      {h.changedAt && <span className="history-time"> · {format(new Date(h.changedAt), 'MMM d, HH:mm')}</span>}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Comments */}
          <div className="card">
            <h3 className="section-title" style={{ marginBottom: 16 }}>
              Comments ({task.comments?.length || 0})
            </h3>
            <div className="comments-list">
              {task.comments?.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--text-3)' }}>No comments yet. Be the first.</p>
              ) : (
                task.comments.map(c => (
                  <div key={c._id} className="comment">
                    <div className="avatar" style={{ width: 30, height: 30, fontSize: 10, flexShrink: 0 }}>
                      {c.author?.name?.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="comment-body">
                      <div className="comment-header">
                        <span className="comment-author">{c.author?.name}</span>
                        <span className="comment-time">{format(new Date(c.createdAt), 'MMM d, HH:mm')}</span>
                      </div>
                      <p className="comment-text">{c.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={submitComment} className="comment-form">
              <div className="avatar" style={{ width: 30, height: 30, fontSize: 10, flexShrink: 0 }}>
                {user?.name?.slice(0, 2).toUpperCase()}
              </div>
              <input
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Add a comment..."
              />
              <button type="submit" className="btn btn-primary btn-icon" disabled={submitting || !comment.trim()}>
                {submitting ? <span className="spinner" style={{ width: 16, height: 16 }} /> : <Send size={16} />}
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="task-sidebar">
          <div className="card task-meta-card">
            <div className="meta-item">
              <span className="meta-label">Status</span>
              {(isAssignee || canEdit) ? (
                <select value={task.status} onChange={handleStatusChange} className="meta-select">
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="in-review">In Review</option>
                  <option value="done">Done</option>
                </select>
              ) : <StatusBadge status={task.status} />}
            </div>
            <div className="meta-item">
              <span className="meta-label">Priority</span>
              <PriorityBadge priority={task.priority} />
            </div>
            <div className="meta-item">
              <span className="meta-label">Project</span>
              {task.project && (
                <Link to={`/projects/${task.project._id}`} className="meta-project" style={{ color: task.project.color }}>
                  {task.project.name}
                </Link>
              )}
            </div>
            <div className="meta-item">
              <span className="meta-label">Assignee</span>
              {task.assignee ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="avatar" style={{ width: 24, height: 24, fontSize: 9 }}>
                    {task.assignee.name?.slice(0, 2).toUpperCase()}
                  </div>
                  <span style={{ fontSize: 13 }}>{task.assignee.name}</span>
                </div>
              ) : <span style={{ fontSize: 13, color: 'var(--text-3)' }}>Unassigned</span>}
            </div>
            <div className="meta-item">
              <span className="meta-label">Due Date</span>
              <span className={`meta-val ${task.isOverdue ? 'meta-overdue' : ''}`}>
                {task.dueDate ? format(new Date(task.dueDate), 'MMM d, yyyy') : '—'}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Created By</span>
              <span className="meta-val">{task.createdBy?.name || '—'}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Created At</span>
              <span className="meta-val">{format(new Date(task.createdAt), 'MMM d, yyyy')}</span>
            </div>
            {task.completedAt && (
              <div className="meta-item">
                <span className="meta-label">Completed</span>
                <span className="meta-val" style={{ color: 'var(--green)' }}>{format(new Date(task.completedAt), 'MMM d, yyyy')}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {showEdit && (
        <TaskModal
          task={task}
          projectId={task.project?._id}
          members={task.project?.members}
          onClose={() => setShowEdit(false)}
          onSaved={() => { setShowEdit(false); load(); }}
        />
      )}
    </div>
  );
}
