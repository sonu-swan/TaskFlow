const User = require('../models/User.model');
const Task = require('../models/Task.model');
const { asyncHandler } = require('../middleware/error.middleware');

// GET /api/team — admin only
exports.getAll = asyncHandler(async (req, res) => {
  const users = await User.find().sort('name').lean();

  // Attach task stats per user
  const taskStats = await Task.aggregate([
    { $group: { _id: '$assignee', total: { $sum: 1 }, done: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } } } },
  ]);
  const statsMap = {};
  taskStats.forEach(s => { statsMap[s._id?.toString()] = s; });

  const result = users.map(u => ({
    ...u,
    tasksAssigned: statsMap[u._id.toString()]?.total || 0,
    tasksCompleted: statsMap[u._id.toString()]?.done || 0,
  }));

  res.json({ success: true, count: result.length, data: result });
});

// PATCH /api/team/:id/role — admin only, cannot demote self
exports.changeRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['admin', 'member'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Role must be "admin" or "member".' });
  }
  if (req.params.id === req.user.id) {
    return res.status(400).json({ success: false, message: 'You cannot change your own role.' });
  }

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true });
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

  res.json({ success: true, message: `${user.name} is now ${role}.`, data: user.toPublic() });
});

// DELETE /api/team/:id — admin only, cannot delete self
exports.deactivate = asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ success: false, message: 'You cannot deactivate your own account.' });
  }
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

  res.json({ success: true, message: `${user.name} deactivated.` });
});
