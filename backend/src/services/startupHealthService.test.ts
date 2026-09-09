import { describe, it, expect, vi, beforeEach } from 'vitest';
import { calculateHealthScore, calculateDetailedHealthScore } from './startupHealthService';
import { Task } from '../models/task.model';
import { Idea } from '../models/idea.model';
import { Milestone } from '../models/milestone.model';
import { Startup } from '../models/startup.model';

// Mock Mongoose models
vi.mock('../models/task.model', () => ({
  Task: {
    find: vi.fn(),
  },
}));

vi.mock('../models/idea.model', () => ({
  Idea: {
    find: vi.fn(),
  },
}));

vi.mock('../models/milestone.model', () => ({
  Milestone: {
    find: vi.fn(),
  },
}));

vi.mock('../models/startup.model', () => ({
  Startup: {
    findById: vi.fn(),
  },
}));

describe('Startup Health Score Calculation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fall back to 100 on empty inputs and score 80% (base items)', async () => {
    // Mock empty arrays for collections
    vi.mocked(Task.find).mockResolvedValue([]);
    vi.mocked(Milestone.find).mockResolvedValue([]);
    vi.mocked(Idea.find).mockResolvedValue([]);
    
    // Mock basic startup profile (only name + stage, fields are empty)
    vi.mocked(Startup.findById).mockResolvedValue({
      name: 'Test Startup',
      stage: 'IDEA',
      teamSize: 1,
    } as any);

    const score = await calculateHealthScore('mock-startup-id');
    const breakdown = await calculateDetailedHealthScore('mock-startup-id');

    // Expected components:
    // Task: 100 * 0.3 = 30
    // Milestone: 100 * 0.25 = 25
    // Idea: 100 * 0.2 = 20
    // KPI: (base 30) * 0.15 = 4.5
    // Team: 100 * 0.1 = 10
    // Total = 30 + 25 + 20 + 4.5 + 10 = 89.5 (rounded to 90)
    expect(score).toBe(90);
    expect(breakdown).toEqual({
      score: 90,
      taskScore: 100,
      milestoneScore: 100,
      ideaScore: 100,
      kpiScore: 30,
      teamScore: 100,
    });
  });

  it('should calculate correct health score with mock data', async () => {
    // 50% completed tasks
    vi.mocked(Task.find as any).mockImplementation((query: any) => {
      // If task find is for a milestone
      if (query && query.milestoneId) {
        return Promise.resolve([{ status: 'DONE' }, { status: 'TODO' }]) as any;
      }
      // General task find
      return Promise.resolve([
        { status: 'DONE' },
        { status: 'TODO' },
        { status: 'IN_PROGRESS' },
        { status: 'DONE' },
      ]) as any;
    });

    // 1 milestone
    vi.mocked(Milestone.find).mockResolvedValue([
      { _id: 'milestone-1', status: 'IN_PROGRESS' },
    ] as any);

    // 33% validated ideas (1 of 3)
    vi.mocked(Idea.find).mockResolvedValue([
      { status: 'VALIDATED' },
      { status: 'VALIDATING' },
      { status: 'RAW' },
    ] as any);

    // All startup settings filled
    vi.mocked(Startup.findById).mockResolvedValue({
      name: 'Acme',
      stage: 'SEED',
      tagline: 'Doing something great',
      description: 'Long description of great things',
      industry: 'SaaS',
      website: 'https://acme.co',
      teamSize: 5,
    } as any);

    const score = await calculateHealthScore('mock-startup-id');
    const breakdown = await calculateDetailedHealthScore('mock-startup-id');

    // Expected components:
    // Task: 50% * 0.3 = 15
    // Milestone: 50% * 0.25 = 12.5
    // Idea: 33.33% * 0.2 = 6.67
    // KPI: (30 + 15 + 15 + 15 + 15 + 10) = 100 * 0.15 = 15
    // Team: 100 * 0.1 = 10
    // Total = 15 + 12.5 + 6.67 + 15 + 10 = 59.17 -> Rounded to 59
    expect(score).toBe(59);
    expect(breakdown).toEqual({
      score: 59,
      taskScore: 50,
      milestoneScore: 50,
      ideaScore: 33,
      kpiScore: 100,
      teamScore: 100,
    });
  });
});
