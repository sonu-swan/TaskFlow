const Task = require('../models/Task.model');
const Project = require('../models/Project.model');
const { asyncHandler } = require('../middleware/error.middleware');

// GET /api/tasks  — with filters
exports.getAll = asyncHandler(async (req, res) => {
  const { project, status, priority, assignee, overdue, page = 1, limit = 30 } = req.query;

  const filter = {};

  // Non-admins only see tasks in their projects
  if (req.user.role !== 'admin') {
    const myProjects = await Project.find({
      $or: [{ createdBy: req.user._id }, { 'members.user': req.user._id }],
    }).select('_id');
    filter.project = { $in: myProjects.map(p => p._id) };
  }

  if (project) filter.project = project;
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (assignee) filter.assignee = assignee === 'me' ? req.user._id : assignee;
  if (overdue === 'true') {
    filter.status = { $ne: 'done' };
    filter.dueDate = { $lt: new Date() };
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate('assignee', 'name avatar')
      .populate('project', 'name color')
      .populate('createdBy', 'name')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Task.countDocuments(filter),
  ]);

  // Add isOverdue to each
  const now = new Date();
  const result = tasks.map(t => ({
    ...t,
    isOverdue: t.status !== 'done' && t.dueDate && t.dueDate < now,
  }));

  res.json({
    success: true,
    data: result,
    pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) },
  });
});

// POST /api/tasks
exports.create = asyncHandler(async (req, res) => {
  const { title, description, project, assignee, status, priority, dueDate, tags } = req.body;

  // Verify creator has access to project
  const proj = await Project.findById(project);
  if (!proj) return res.status(404).json({ success: false, message: 'Project not found.' });

  const isMember = proj.members.some(m => m.user.toString() === req.user.id);
  if (!isMember && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'You are not a member of this project.' });
  }

  const task = await Task.create({
    title, description, project, assignee, status, priority, dueDate, tags,
    createdBy: req.user._id,
    statusHistory: [{ from: null, to: status || 'todo', changedBy: req.user._id }],
  });

  await task.populate('assignee', 'name avatar');
  await task.populate('project', 'name color');

  res.status(201).json({ success: true, message: 'Task created.', data: task });
});

// GET /api/tasks/:id
exports.getOne = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('assignee', 'name email avatar')
    .populate('createdBy', 'name')
    .populate('project', 'name color members')
    .populate('comments.author', 'name avatar');

  if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

  // Access check
  if (req.user.role !== 'admin') {
    const project = task.project;
    const isMember = project.members.some(m => m.user.toString() === req.user.id);
    if (!isMember) return res.status(403).json({ success: false, message: 'Access denied.' });
  }

  res.json({ success: true, data: task });
});

// PATCH /api/tasks/:id
exports.update = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

  const { title, description, assignee, priority, dueDate, tags } = req.body;

  // Track status change
  if (req.body.status && req.body.status !== task.status) {
    task.statusHistory.push({ from: task.status, to: req.body.status, changedBy: req.user._id });
    task.status = req.body.status;
  }

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (assignee !== undefined) task.assignee = assignee;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate;
  if (tags !== undefined) task.tags = tags;

  await task.save();
  await task.populate('assignee', 'name avatar');
  await task.populate('project', 'name color');

  res.json({ success: true, message: 'Task updated.', data: task });
});

// DELETE /api/tasks/:id — admin or task creator only
exports.remove = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

  const isCreator = task.createdBy.toString() === req.user.id;
  if (!isCreator && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Only task creator or admin can delete this task.' });
  }

  await task.deleteOne();
  res.json({ success: true, message: 'Task deleted.' });
});

// POST /api/tasks/:id/comments
exports.addComment = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).json({ success: false, message: 'Comment text is required.' });

  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

  task.comments.push({ author: req.user._id, text: text.trim() });
  await task.save();
  await task.populate('comments.author', 'name avatar');

  res.status(201).json({ success: true, message: 'Comment added.', data: task.comments.at(-1) });
});

// GET /api/tasks/dashboard — stats for current user
exports.getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();

  const [myTasks, overdueTasks, recentlyCompleted] = await Promise.all([
    Task.find({ assignee: userId }).select('status dueDate').lean(),
    Task.find({ assignee: userId, status: { $ne: 'done' }, dueDate: { $lt: now } })
      .populate('project', 'name color')
      .sort('dueDate')
      .limit(5)
      .lean(),
    Task.find({ assignee: userId, status: 'done', completedAt: { $gte: new Date(now - 30 * 86400000) } })
      .select('title completedAt')
      .sort('-completedAt')
      .limit(5)
      .lean(),
  ]);

  const statusCounts = { todo: 0, 'in-progress': 0, 'in-review': 0, done: 0 };
  myTasks.forEach(t => { if (statusCounts[t.status] !== undefined) statusCounts[t.status]++; });

  res.json({
    success: true,
    data: {
      totalAssigned: myTasks.length,
      statusCounts,
      overdueCount: overdueTasks.length,
      overdueTasks,
      recentlyCompleted,
    },
  });
});
