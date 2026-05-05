import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { projectsAPI, tasksAPI, teamAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Plus, Settings, UserPlus, UserMinus, ArrowLeft, Trash2 } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import ProjectModal from '../components/ProjectModal';
import TaskModal from '../components/TaskModal';
import { format } from 'date-fns';
import './ProjectDetailPage.css';

const COLUMNS = [
  { key: 'todo', label: 'To Do' },
  { key: 'in-progress', label: 'In Progress' },
  { key: 'in-review', label: 'In Review' },
  { key: 'done', label: 'Done' },
];

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [showAddMember, setShowAddMember] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [addMemberId, setAddMemberId] = useState('');
  const [view, setView] = useState('kanban'); // kanban | list

  const load = useCallback(() => {
    Promise.all([projectsAPI.getOne(id), projectsAPI.getStats(id)])
      .then(([r, s]) => {
        setProject(r.data.data.project);
        setTasks(r.data.data.tasks);
        setStats(s.data.data);
      })
      .catch(() => toast.error('Failed to load project'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (isAdmin && showAddMember) {
      teamAPI.getAll().then(r => setAllUsers(r.data.data)).catch(() => {});
    }
  }, [isAdmin, showAddMember]);

  const handleAddMember = async () => {
    if (!addMemberId) return;
    try {
      await projectsAPI.addMember(id, { userId: addMemberId });
      toast.success('Member added');
      setShowAddMember(false);
      setAddMemberId('');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add member'); }
  };

  const handleRemoveMember = async uid => {
    if (!window.confirm('Remove this member?')) return;
    try {
      await projectsAPI.removeMember(id, uid);
      toast.success('Member removed');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDeleteTask = async (e, taskId) => {
    e.stopPropagation();
    if (!window.confirm('Delete this task?')) return;
    try {
      await tasksAPI.delete(taskId);
      toast.success('Task deleted');
      load();
    } catch { toast.error('Failed to delete task'); }
  };

  const isLead = project?.members?.some(m => m.user?._id === user?._id && m.role === 'lead') || isAdmin;

  if (loading) return <div className="page-loading"><div className="spinner" style={{ width: 32, height: 32 }} /></div>;
  if (!project) return <div className="empty-state"><p>Project not found.</p></div>;

  const tasksByStatus = COLUMNS.reduce((acc, c) => {
    acc[c.key] = tasks.filter(t => t.status === c.key);
    return acc;
  }, {});

  return (
    <div className="page-enter project-detail">
      {/* Header */}
      <div className="project-detail-header">
        <div className="project-detail-title-row">
          <Link to="/projects" className="back-btn"><ArrowLeft size={16} /> Projects</Link>
          <div className="project-color-dot" style={{ background: project.color }} />
          <h1 className="page-title">{project.name}</h1>
          <StatusBadge status={project.status} />
        </div>
        <div className="project-detail-actions">
          <button className={`btn btn-ghost btn-sm ${view === 'list' ? 'active-view' : ''}`} onClick={() => setView('list')}>List</button>
          <button className={`btn btn-ghost btn-sm ${view === 'kanban' ? 'active-view' : ''}`} onClick={() => setView('kanban')}>Kanban</button>
          {isLead && (
            <button className="btn btn-ghost btn-sm" onClick={() => setShowEditModal(true)}>
              <Settings size={14} /> Edit
            </button>
          )}
          {isAdmin && (
            <button className="btn btn-primary btn-sm" onClick={() => { setEditTask(null); setShowTaskModal(true); }}>
              <Plus size={14} /> Add Task
            </button>
          )}
        </div>
      </div>

      {/* Description */}
      {project.description && <p className="project-desc">{project.description}</p>}

      {/* Stats bar */}
      {stats && (
        <div className="project-stats-bar">
          {COLUMNS.map(c => (
            <div key={c.key} className="project-stat-pill">
              <span className="project-stat-num">{stats[c.key] || 0}</span>
              <span className="project-stat-label">{c.label}</span>
            </div>
          ))}
          {stats.overdue > 0 && (
            <div className="project-stat-pill project-stat-overdue">
              <span className="project-stat-num">{stats.overdue}</span>
              <span className="project-stat-label">Overdue</span>
            </div>
          )}
        </div>
      )}

      {/* Members section */}
      <div className="card project-members-card">
        <div className="section-header">
          <span className="section-title">Team ({project.members?.length || 0})</span>
          {isAdmin && (
            <button className="btn btn-ghost btn-sm" onClick={() => setShowAddMember(s => !s)}>
              <UserPlus size={14} /> Add Member
            </button>
          )}
        </div>
        {showAddMember && (
          <div className="add-member-row">
            <select value={addMemberId} onChange={e => setAddMemberId(e.target.value)} style={{ flex: 1 }}>
              <option value="">Select a user...</option>
              {allUsers
                .filter(u => !project.members?.some(m => m.user?._id === u._id))
                .map(u => <option key={u._id} value={u._id}>{u.name} ({u.role})</option>)
              }
            </select>
            <button className="btn btn-primary btn-sm" onClick={handleAddMember}>Add</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowAddMember(false)}>Cancel</button>
          </div>
        )}
        <div className="members-list">
          {project.members?.map(m => (
            <div key={m.user?._id} className="member-chip">
              <div className="avatar" style={{ width: 28, height: 28, fontSize: 10 }}>
                {m.user?.name?.slice(0, 2).toUpperCase()}
              </div>
              <span className="member-chip-name">{m.user?.name}</span>
              <span className="member-chip-role">{m.role}</span>
              {isAdmin && m.user?._id !== project.createdBy?._id && (
                <button
                  className="btn btn-icon btn-ghost"
                  style={{ padding: '2px', color: 'var(--red)' }}
                  onClick={() => handleRemoveMember(m.user?._id)}
                  title="Remove member"
                >
                  <UserMinus size={13} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Tasks */}
      {view === 'kanban' ? (
        <div className="kanban-board">
          {COLUMNS.map(col => (
            <div key={col.key} className="kanban-col">
              <div className="kanban-col-header">
                <span className="kanban-col-title">{col.label}</span>
                <span className="kanban-col-count">{tasksByStatus[col.key]?.length || 0}</span>
              </div>
              <div className="kanban-col-tasks">
                {tasksByStatus[col.key]?.length === 0 ? (
                  <div className="kanban-empty">No tasks</div>
                ) : (
                  tasksByStatus[col.key].map(t => (
                    <div
                      key={t._id}
                      className="kanban-task"
                      onClick={() => { setEditTask(t); setShowTaskModal(true); }}
                    >
                      <div className="kanban-task-top">
                        <PriorityBadge priority={t.priority} />
                        {(isAdmin || t.createdBy?._id === user?._id) && (
                          <button
                            className="btn btn-icon btn-ghost kanban-delete"
                            onClick={e => handleDeleteTask(e, t._id)}
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                      <p className="kanban-task-title">{t.title}</p>
                      <div className="kanban-task-meta">
                        {t.assignee ? (
                          <div className="avatar" style={{ width: 22, height: 22, fontSize: 9 }}>
                            {t.assignee.name?.slice(0, 2).toUpperCase()}
                          </div>
                        ) : <span className="unassigned">Unassigned</span>}
                        {t.dueDate && (
                          <span className={`task-due ${t.isOverdue ? 'task-due-overdue' : ''}`}>
                            {format(new Date(t.dueDate), 'MMM d')}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
                {isAdmin && (
                  <button
                    className="kanban-add-btn"
                    onClick={() => { setEditTask({ status: col.key, project: project._id }); setShowTaskModal(true); }}
                  >
                    <Plus size={14} /> Add task
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card task-table-wrap">
          <table className="task-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assignee</th>
                <th>Due Date</th>
                {isAdmin && <th></th>}
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-3)', padding: 32 }}>No tasks yet</td></tr>
              ) : tasks.map(t => (
                <tr
                  key={t._id}
                  className="task-table-row"
                  onClick={() => { setEditTask(t); setShowTaskModal(true); }}
                >
                  <td className="task-table-title">{t.title}</td>
                  <td><StatusBadge status={t.status} /></td>
                  <td><PriorityBadge priority={t.priority} /></td>
                  <td>{t.assignee?.name || <span style={{ color: 'var(--text-3)' }}>—</span>}</td>
                  <td className={t.isOverdue ? 'overdue-cell' : ''}>
                    {t.dueDate ? format(new Date(t.dueDate), 'MMM d, yyyy') : '—'}
                  </td>
                  {isAdmin && (
                    <td>
                      <button className="btn btn-icon btn-ghost" onClick={e => handleDeleteTask(e, t._id)} style={{ color: 'var(--red)' }}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showEditModal && (
        <ProjectModal project={project} onClose={() => setShowEditModal(false)} onSaved={() => { setShowEditModal(false); load(); }} />
      )}
      {showTaskModal && (
        <TaskModal
          task={editTask}
          projectId={id}
          members={project.members}
          onClose={() => { setShowTaskModal(false); setEditTask(null); }}
          onSaved={() => { setShowTaskModal(false); setEditTask(null); load(); }}
        />
      )}
    </div>
  );
}
