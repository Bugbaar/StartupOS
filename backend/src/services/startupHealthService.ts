import { Task } from '../models/task.model';
import { Idea } from '../models/idea.model';
import { Milestone } from '../models/milestone.model';
import { Startup } from '../models/startup.model';

export const calculateDetailedHealthScore = async (
  startupId: string
): Promise<{
  score: number;
  taskScore: number;
  milestoneScore: number;
  ideaScore: number;
  kpiScore: number;
  teamScore: number;
}> => {
  const [tasks, milestones, ideas, startup] = await Promise.all([
    Task.find({ startupId }),
    Milestone.find({ startupId }),
    Idea.find({ startupId }),
    Startup.findById(startupId),
  ]);

  // 1. Task Completion (30%)
  let taskScore = 100;
  if (tasks.length > 0) {
    const completedTasks = tasks.filter((t) => t.status === 'DONE').length;
    taskScore = Math.round((completedTasks / tasks.length) * 100);
  }

  // 2. Milestone Progress (25%)
  let milestoneScore = 100;
  if (milestones.length > 0) {
    let totalProgress = 0;
    await Promise.all(
      milestones.map(async (m) => {
        const mTasks = await Task.find({ milestoneId: m._id, startupId });
        if (mTasks.length > 0) {
          const mCompleted = mTasks.filter((t) => t.status === 'DONE').length;
          totalProgress += (mCompleted / mTasks.length) * 100;
        } else {
          // If milestone has no tasks, it gets 100 progress if completed, else 0
          totalProgress += m.status === 'COMPLETED' ? 100 : 0;
        }
      })
    );
    milestoneScore = Math.round(totalProgress / milestones.length);
  }

  // 3. Idea Validation (20%)
  let ideaScore = 100;
  if (ideas.length > 0) {
    const validatedIdeas = ideas.filter((i) => i.status === 'VALIDATED').length;
    ideaScore = Math.round((validatedIdeas / ideas.length) * 100);
  }

  // 4. KPI Profile Completion (15%)
  let kpiScore = 30; // Base points for name + stage (since they are required)
  if (startup) {
    if (startup.tagline && startup.tagline.trim() !== '') kpiScore += 15;
    if (startup.description && startup.description.trim() !== '') kpiScore += 15;
    if (startup.industry && startup.industry.trim() !== '') kpiScore += 15;
    if (startup.website && startup.website.trim() !== '') kpiScore += 15;
    if (startup.teamSize > 1) kpiScore += 10;
  }

  // 5. Team Activity Score (10% weight) - Default fallback
  const teamScore = 100;

  // Weighted aggregation
  const healthScore =
    taskScore * 0.3 +
    milestoneScore * 0.25 +
    ideaScore * 0.2 +
    kpiScore * 0.15 +
    teamScore * 0.1;

  return {
    score: Math.round(healthScore),
    taskScore,
    milestoneScore,
    ideaScore,
    kpiScore,
    teamScore,
  };
};

export const calculateHealthScore = async (startupId: string): Promise<number> => {
  try {
    const details = await calculateDetailedHealthScore(startupId);
    return details.score;
  } catch (error) {
    console.error('Error calculating health score:', error);
    return 50; // default average
  }
};
