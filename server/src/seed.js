import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Team from './models/Team.js';
import Task from './models/Task.js';
import ActivityLog from './models/ActivityLog.js';

async function seed() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Team.deleteMany({}),
    Task.deleteMany({}),
    ActivityLog.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash('Password123!', 10);

  const [faculty, studentA, studentB, studentC, studentD] = await User.create([
    {
      name: 'Dr. Meera Nair',
      email: 'faculty@college.edu',
      passwordHash,
      role: 'faculty',
      department: 'Computer Science',
      avatarColor: '#7c3aed',
    },
    {
      name: 'Aarav Sharma (Student A)',
      email: 'studenta@college.edu',
      passwordHash,
      role: 'student',
      department: 'Computer Science',
      rollNumber: 'CS21B001',
      avatarColor: '#4f46e5',
    },
    {
      name: 'Bhavna Patel (Student B)',
      email: 'studentb@college.edu',
      passwordHash,
      role: 'student',
      department: 'Computer Science',
      rollNumber: 'CS21B014',
      avatarColor: '#0d9488',
    },
    {
      name: 'Chirag Verma (Student C)',
      email: 'studentc@college.edu',
      passwordHash,
      role: 'student',
      department: 'Computer Science',
      rollNumber: 'CS21B029',
      avatarColor: '#d97706',
    },
    {
      name: 'Divya Rao (Student D)',
      email: 'studentd@college.edu',
      passwordHash,
      role: 'student',
      department: 'Computer Science',
      rollNumber: 'CS21B042',
      avatarColor: '#db2777',
    },
  ]);

  const team = await Team.create({
    name: 'Capstone Group 4',
    projectTitle: 'Smart Campus Navigation & Attendance System',
    courseCode: 'CS402',
    description:
      'Final year software engineering group project tracking backend APIs, UI modules, testing, and documentation.',
    inviteCode: 'TP-DEMO04',
    createdBy: studentA._id,
    members: [
      { user: studentA._id, teamRole: 'lead' },
      { user: studentB._id, teamRole: 'member' },
      { user: studentC._id, teamRole: 'member' },
      { user: studentD._id, teamRole: 'member' },
      { user: faculty._id, teamRole: 'faculty' },
    ],
  });

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  const taskTemplates = [
    // Student A: 5 assigned, 5 completed
    { title: 'Design MongoDB ER schema & Mongoose models', assignee: studentA, status: 'completed', priority: 'high', daysAgo: 8 },
    { title: 'Implement JWT authentication & role middleware', assignee: studentA, status: 'completed', priority: 'high', daysAgo: 6 },
    { title: 'Build REST API endpoints for attendance check-in', assignee: studentA, status: 'completed', priority: 'medium', daysAgo: 5 },
    { title: 'Integrate Cloudinary proof upload service', assignee: studentA, status: 'completed', priority: 'medium', daysAgo: 3 },
    { title: 'Write unit & integration tests for auth routes', assignee: studentA, status: 'completed', priority: 'high', daysAgo: 1 },

    // Student B: 5 assigned, 4 completed, 1 ongoing
    { title: 'Create React layout & Tailwind theme system', assignee: studentB, status: 'completed', priority: 'high', daysAgo: 7 },
    { title: 'Build interactive campus map component', assignee: studentB, status: 'completed', priority: 'high', daysAgo: 5 },
    { title: 'Develop student attendance QR scanner view', assignee: studentB, status: 'completed', priority: 'medium', daysAgo: 4 },
    { title: 'Connect Recharts analytics graphs to API', assignee: studentB, status: 'completed', priority: 'medium', daysAgo: 2 },
    { title: 'Polish responsive mobile navigation drawer', assignee: studentB, status: 'ongoing', priority: 'low', daysAgo: 1 },

    // Student C: 5 assigned, 2 completed, 2 ongoing, 1 pending
    { title: 'Draft SRS and architecture sequence diagrams', assignee: studentC, status: 'completed', priority: 'high', daysAgo: 6 },
    { title: 'Configure seeded demo dataset for presentation', assignee: studentC, status: 'completed', priority: 'medium', daysAgo: 3 },
    { title: 'Prepare Postman collection & API docs', assignee: studentC, status: 'ongoing', priority: 'medium', daysAgo: 2 },
    { title: 'Record demo walkthrough screenshots', assignee: studentC, status: 'ongoing', priority: 'low', daysAgo: 1 },
    { title: 'Compile final project report appendix', assignee: studentC, status: 'pending', priority: 'medium', daysAgo: 0 },

    // Student D: 5 assigned, 1 completed, 1 ongoing, 3 pending
    { title: 'Collect campus building GPS coordinates', assignee: studentD, status: 'completed', priority: 'medium', daysAgo: 5 },
    { title: 'Create user survey feedback form', assignee: studentD, status: 'ongoing', priority: 'low', daysAgo: 2 },
    { title: 'Benchmark page load times with Lighthouse', assignee: studentD, status: 'pending', priority: 'medium', daysAgo: 0 },
    { title: 'Design final presentation slide deck', assignee: studentD, status: 'pending', priority: 'high', daysAgo: 0 },
    { title: 'Verify accessibility contrast across pages', assignee: studentD, status: 'pending', priority: 'low', daysAgo: 0 },
  ];

  const createdTasks = [];
  for (const item of taskTemplates) {
    const createdAt = new Date(now - (item.daysAgo + 2) * day);
    const completedAt =
      item.status === 'completed' ? new Date(now - item.daysAgo * day) : null;

    const submissions =
      item.status === 'completed'
        ? [
            {
              submittedBy: item.assignee._id,
              note: `Completed "${item.title}" and verified outputs with team.`,
              externalUrl: 'https://github.com/example/smart-campus/pull/12',
              files: [],
              submittedAt: completedAt,
            },
          ]
        : [];

    const task = await Task.create({
      team: team._id,
      title: item.title,
      description: `Deliverable assigned to ${item.assignee.name} for ${team.name}.`,
      assignedTo: item.assignee._id,
      createdBy: studentA._id,
      status: item.status,
      priority: item.priority,
      dueDate: new Date(now + 5 * day),
      startedAt: item.status !== 'pending' ? createdAt : null,
      completedAt,
      completedBy: item.status === 'completed' ? item.assignee._id : null,
      submissions,
      createdAt,
      updatedAt: completedAt || createdAt,
    });
    createdTasks.push(task);
  }

  await ActivityLog.create([
    {
      team: team._id,
      actor: studentA._id,
      action: 'team_created',
      summary: `${studentA.name} created team "${team.name}" (${team.inviteCode})`,
      createdAt: new Date(now - 10 * day),
    },
    ...createdTasks.slice(0, 6).map((t, idx) => ({
      team: team._id,
      actor: t.assignedTo,
      action: t.status === 'completed' ? 'work_submitted' : 'task_status_changed',
      task: t._id,
      summary:
        t.status === 'completed'
          ? `Submitted proof of work and completed "${t.title}"`
          : `Moved "${t.title}" to ${t.status}`,
      createdAt: new Date(now - (8 - idx) * day),
    })),
  ]);

  console.log('Seed completed! Demo team invite code:', team.inviteCode);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
