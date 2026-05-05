require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User.model');
const Project = require('../models/Project.model');
const Task = require('../models/Task.model');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Seeding...');

  await Promise.all([User.deleteMany(), Project.deleteMany(), Task.deleteMany()]);

  const hashedPass = await bcrypt.hash('demo1234', 12);

  const [admin, member1, member2, member3] = await User.insertMany([
    { name: 'Priya Mehta', email: 'admin@taskflow.io', password: hashedPass, role: 'admin', isActive: true },
    { name: 'Arjun Shah', email: 'arjun@taskflow.io', password: hashedPass, role: 'member', isActive: true },
    { name: 'Kavya Rao', email: 'kavya@taskflow.io', password: hashedPass, role: 'member', isActive: true },
    { name: 'Rahul Das', email: 'rahul@taskflow.io', password: hashedPass, role: 'member', isActive: true },
  ]);

  const proj1 = await Project.create({
    name: 'PayFlow Redesign',
    description: 'Complete UI overhaul of the payment dashboard',
    color: '#58a6ff',
    createdBy: admin._id,
    members: [
      { user: admin._id, role: 'lead' },
      { user: member1._id, role: 'member' },
      { user: member2._id, role: 'member' },
    ],
  });

  const proj2 = await Project.create({
    name: 'Mobile App v2',
    description: 'Native iOS & Android builds with offline support',
    color: '#bc8cff',
    createdBy: admin._id,
    members: [
      { user: admin._id, role: 'lead' },
      { user: member1._id, role: 'member' },
      { user: member3._id, role: 'member' },
    ],
  });

  await Task.insertMany([
    { title: 'Set up component library', project: proj1._id, createdBy: admin._id, assignee: member1._id, status: 'done', priority: 'high', dueDate: new Date('2026-04-20'), completedAt: new Date('2026-04-19') },
    { title: 'Design token system', project: proj1._id, createdBy: admin._id, assignee: member2._id, status: 'done', priority: 'medium', dueDate: new Date('2026-04-25'), completedAt: new Date('2026-04-24') },
    { title: 'Dashboard wireframes', project: proj1._id, createdBy: admin._id, assignee: member1._id, status: 'in-progress', priority: 'high', dueDate: new Date('2026-05-10') },
    { title: 'User research interviews', project: proj1._id, createdBy: admin._id, assignee: admin._id, status: 'todo', priority: 'medium', dueDate: new Date('2026-05-15') },
    { title: 'Onboarding flow screens', project: proj2._id, createdBy: admin._id, assignee: member2._id, status: 'in-progress', priority: 'high', dueDate: new Date('2026-04-30') },
    { title: 'Offline sync architecture', project: proj2._id, createdBy: admin._id, assignee: member3._id, status: 'todo', priority: 'high', dueDate: new Date('2026-05-20') },
    { title: 'Rate limiting middleware', project: proj1._id, createdBy: admin._id, assignee: member2._id, status: 'todo', priority: 'medium', dueDate: new Date('2026-04-28') },
  ]);

  console.log('✅ Seed complete');
  console.log('   admin@taskflow.io / demo1234 → Admin');
  console.log('   arjun@taskflow.io / demo1234 → Member');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
