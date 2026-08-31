import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { User } from '../models/user.model';
import { Startup } from '../models/startup.model';
import { StartupMember } from '../models/startup-member.model';
import { Idea } from '../models/idea.model';
import { Task } from '../models/task.model';
import { Milestone } from '../models/milestone.model';

// Load env vars
dotenv.config({ path: path.join(__dirname, '../../.env') });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/startupos';

async function seed() {
  console.log('Connecting to database...');
  await mongoose.connect(MONGO_URI);
  console.log('Connected successfully!');

  const email = 'uditpathak65@gmail.com';
  
  // Clean existing data for this user to avoid duplicates
  console.log(`Cleaning existing records for email: ${email}`);
  const oldUser = await User.findOne({ email });
  if (oldUser) {
    const startups = await Startup.find({ ownerId: oldUser._id });
    const startupIds = startups.map(s => s._id);

    await Task.deleteMany({ startupId: { $in: startupIds } });
    await Idea.deleteMany({ startupId: { $in: startupIds } });
    await Milestone.deleteMany({ startupId: { $in: startupIds } });
    await StartupMember.deleteMany({ startupId: { $in: startupIds } });
    await Startup.deleteMany({ ownerId: oldUser._id });
    await User.deleteOne({ _id: oldUser._id });
    console.log('Cleared existing records!');
  }

  // Create User
  console.log('Creating seed user...');
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('password123', salt);
  const user = await User.create({
    email,
    passwordHash,
    firstName: 'Udit',
    lastName: 'Pathak',
  });
  console.log(`User created: ${user.firstName} ${user.lastName} (${user.email})`);

  // Create Startup
  console.log('Creating startup workspace...');
  const startup = await Startup.create({
    name: 'StartupOS',
    tagline: 'The Open-Source Operating System for Founders',
    description: 'An open-source platform designed to help founders build, launch, manage, and scale startups from idea to execution.',
    industry: 'SaaS',
    stage: 'SEED',
    website: 'https://startupos.dev',
    teamSize: 5,
    ownerId: user._id,
  });
  console.log(`Startup created: ${startup.name}`);

  // Create Startup Membership
  await StartupMember.create({
    startupId: startup._id,
    userId: user._id,
    role: 'OWNER',
  });

  // Link Startup to User
  user.currentStartupId = startup._id as any;
  await user.save();

  // Create Milestones
  console.log('Creating milestones...');
  const m1 = await Milestone.create({
    startupId: startup._id,
    title: 'Prototype Validation',
    description: 'Build and test low-fidelity interactive mockups with focus groups.',
    status: 'COMPLETED',
    startDate: new Date('2026-07-01'),
    dueDate: new Date('2026-07-31'),
    createdBy: user._id,
  });

  const m2 = await Milestone.create({
    startupId: startup._id,
    title: 'Beta Launch',
    description: 'Launch the MVP core modules to initial 100 private beta users.',
    status: 'IN_PROGRESS',
    startDate: new Date('2026-08-01'),
    dueDate: new Date('2026-09-15'),
    createdBy: user._id,
  });

  const m3 = await Milestone.create({
    startupId: startup._id,
    title: 'Public Release v1.0',
    description: 'Open general availability registrations and deploy to cloud production cluster.',
    status: 'PLANNED',
    startDate: new Date('2026-10-01'),
    dueDate: new Date('2026-11-30'),
    createdBy: user._id,
  });

  // Create Tasks
  console.log('Creating tasks...');
  // Completed tasks for Milestone 1
  await Task.create({
    startupId: startup._id,
    title: 'User Interview Surveys',
    description: 'Perform surveys with 30 target entrepreneurs on dashboard requirements.',
    status: 'DONE',
    priority: 'MEDIUM',
    dueDate: new Date('2026-07-25'),
    milestoneId: m1._id,
    createdBy: user._id,
    assignee: 'Udit Pathak',
  });

  await Task.create({
    startupId: startup._id,
    title: 'Design Figma Interactive Mockups',
    description: 'Create desktop and mobile prototypes of layout header, task kanbans and roadmap UI pages.',
    status: 'DONE',
    priority: 'HIGH',
    dueDate: new Date('2026-07-20'),
    milestoneId: m1._id,
    createdBy: user._id,
    assignee: 'Udit Pathak',
  });

  // In-Progress and Todo tasks for Milestone 2
  await Task.create({
    startupId: startup._id,
    title: 'Integrate Google OAuth',
    description: 'Implement Google Identity Services token exchange and verification logic on the server.',
    status: 'IN_PROGRESS',
    priority: 'URGENT',
    dueDate: new Date('2026-09-05'),
    milestoneId: m2._id,
    createdBy: user._id,
    assignee: 'Udit Pathak',
  });

  await Task.create({
    startupId: startup._id,
    title: 'Redesign Onboarding Wizard',
    description: 'Upgrade the workspace creation flow with custom cards, limits, and visual aesthetics.',
    status: 'TODO',
    priority: 'HIGH',
    dueDate: new Date('2026-09-10'),
    milestoneId: m2._id,
    createdBy: user._id,
    assignee: 'Udit Pathak',
  });

  await Task.create({
    startupId: startup._id,
    title: 'Build Interactive Dashboard Charts',
    description: 'Build custom, lightweight SVG dashboard widgets showing health history and execution metrics.',
    status: 'DONE',
    priority: 'HIGH',
    dueDate: new Date('2026-08-28'),
    milestoneId: m2._id,
    createdBy: user._id,
    assignee: 'Udit Pathak',
  });

  // Backlog tasks
  await Task.create({
    startupId: startup._id,
    title: 'Dark Mode Support',
    description: 'Configure CSS variables and Tailwind themes to allow toggleable dark background colors.',
    status: 'BACKLOG',
    priority: 'LOW',
    dueDate: new Date('2026-09-20'),
    createdBy: user._id,
    assignee: 'Udit Pathak',
  });

  // Create Ideas
  console.log('Creating ideas...');
  await Idea.create({
    startupId: startup._id,
    title: 'Founder Network Directory',
    description: 'A peer-to-peer matchmaking service connecting technical co-founders with domain experts.',
    problem: 'Founders struggle to find reliable co-founders with complementary skills.',
    targetCustomer: 'Early-stage tech founders and entrepreneurs.',
    solution: 'AI-driven matching based on profiles, portfolio, and personality alignment.',
    status: 'VALIDATED',
    priority: 'HIGH',
    validationScore: 85,
    validationNotes: 'Excellent feedback from 50+ interviewees; prototype signup rate exceeded 20%.',
    createdBy: user._id,
  });

  await Idea.create({
    startupId: startup._id,
    title: 'Marketing Analytics Hub',
    description: 'A single dashboard connecting Stripe, Google Analytics, and email campaign providers.',
    problem: 'Tracking marketing campaign ROI across 5 different dashboards is tedious and fragmented.',
    targetCustomer: 'Growth marketers and bootstrapped SaaS teams.',
    solution: 'Centralized telemetry dashboard with visual custom reports.',
    status: 'VALIDATING',
    priority: 'MEDIUM',
    validationScore: 55,
    validationNotes: 'Customer interviews in progress. High interest in Stripe + Email integration.',
    createdBy: user._id,
  });

  await Idea.create({
    startupId: startup._id,
    title: 'Fundraising Deck Hub',
    description: 'Self-hosted investor deck tracking service with analytics on page views and time spent.',
    problem: 'Founders send PDF decks without knowing if investors opened them or which slides they viewed.',
    targetCustomer: 'Founders currently raising Pre-Seed/Seed rounds.',
    solution: 'Interactive web-based deck viewer with detailed analytics dashboard.',
    status: 'RAW',
    priority: 'HIGH',
    validationScore: 30,
    validationNotes: 'Initial ideation phase. Need to interview VC investors.',
    createdBy: user._id,
  });

  console.log('Seeding completed successfully!');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seeding failed:', err);
  mongoose.disconnect();
});
