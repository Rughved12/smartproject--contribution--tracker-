import Task from '../models/Task.js';
import ActivityLog from '../models/ActivityLog.js';
import { getAuthorizedTeam, getContributorMembers } from '../utils/teamAccess.js';

export const CONTRIBUTION_DISCLAIMER =
  'Task completion is only an indicator of activity, not definitive proof of actual effort or quality. Faculty should review uploaded proof artifacts and activity logs alongside metrics.';

/**
 * Compute per-member and team-level contribution analytics from tasks and logs.
 */
export async function buildTeamAnalytics(team) {
  const tasks = await Task.find({ team: team._id })
    .populate('assignedTo', 'name email role rollNumber avatarColor')
    .populate('completedBy', 'name email')
    .lean();

  const contributors = getContributorMembers(team);
  const memberStatsMap = new Map();

  for (const m of contributors) {
    const uid = m.user._id.toString();
    memberStatsMap.set(uid, {
      userId: uid,
      name: m.user.name,
      email: m.user.email,
      rollNumber: m.user.rollNumber || '',
      avatarColor: m.user.avatarColor,
      teamRole: m.teamRole,
      assignedTasks: 0,
      completedTasks: 0,
      ongoingTasks: 0,
      pendingTasks: 0,
      completionRate: 0,
      submissionCount: 0,
      proofFileCount: 0,
    });
  }

  let totalCompleted = 0;
  let totalOngoing = 0;
  let totalPending = 0;
  let totalSubmissions = 0;
  let totalProofFiles = 0;

  const timelineMap = new Map();

  for (const task of tasks) {
    const assigneeId = task.assignedTo?._id?.toString();
    if (assigneeId && !memberStatsMap.has(assigneeId)) {
      memberStatsMap.set(assigneeId, {
        userId: assigneeId,
        name: task.assignedTo.name,
        email: task.assignedTo.email,
        rollNumber: task.assignedTo.rollNumber || '',
        avatarColor: task.assignedTo.avatarColor,
        teamRole: 'member',
        assignedTasks: 0,
        completedTasks: 0,
        ongoingTasks: 0,
        pendingTasks: 0,
        completionRate: 0,
        submissionCount: 0,
        proofFileCount: 0,
      });
    }

    const memberStat = assigneeId ? memberStatsMap.get(assigneeId) : null;
    if (memberStat) {
      memberStat.assignedTasks += 1;
      if (task.status === 'completed') memberStat.completedTasks += 1;
      else if (task.status === 'ongoing') memberStat.ongoingTasks += 1;
      else memberStat.pendingTasks += 1;
    }

    if (task.status === 'completed') {
      totalCompleted += 1;
      if (task.completedAt) {
        const dayKey = new Date(task.completedAt).toISOString().slice(0, 10);
        timelineMap.set(dayKey, (timelineMap.get(dayKey) || 0) + 1);
      }
    } else if (task.status === 'ongoing') {
      totalOngoing += 1;
    } else {
      totalPending += 1;
    }

    for (const sub of task.submissions || []) {
      totalSubmissions += 1;
      const filesCount = sub.files?.length || 0;
      totalProofFiles += filesCount;

      const submitterId = sub.submittedBy?.toString();
      if (submitterId && memberStatsMap.has(submitterId)) {
        const subMember = memberStatsMap.get(submitterId);
        subMember.submissionCount += 1;
        subMember.proofFileCount += filesCount;
      }
    }
  }

  const members = Array.from(memberStatsMap.values()).map((m) => ({
    ...m,
    completionRate:
      m.assignedTasks > 0 ? Math.round((m.completedTasks / m.assignedTasks) * 100) : 0,
    completedSharePct:
      totalCompleted > 0 ? Math.round((m.completedTasks / totalCompleted) * 100) : 0,
  }));

  const timeline = Array.from(timelineMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, completed]) => ({ date, completed }));

  // Identify simple distribution spread insight for faculty review
  const completedCounts = members.map((m) => m.completedTasks);
  const maxCompleted = completedCounts.length ? Math.max(...completedCounts) : 0;
  const minCompleted = completedCounts.length ? Math.min(...completedCounts) : 0;

  return {
    disclaimer: CONTRIBUTION_DISCLAIMER,
    summary: {
      totalMembers: members.length,
      totalTasks: tasks.length,
      completedTasks: totalCompleted,
      ongoingTasks: totalOngoing,
      pendingTasks: totalPending,
      overallCompletionRate:
        tasks.length > 0 ? Math.round((totalCompleted / tasks.length) * 100) : 0,
      totalSubmissions,
      totalProofFiles,
      completionSpread: maxCompleted - minCompleted,
    },
    statusDistribution: [
      { name: 'Completed', value: totalCompleted, color: '#10b981' },
      { name: 'Ongoing', value: totalOngoing, color: '#3b82f6' },
      { name: 'Pending', value: totalPending, color: '#f59e0b' },
    ],
    members,
    timeline,
  };
}

export async function getTeamAnalytics(req, res, next) {
  try {
    const team = await getAuthorizedTeam(req.params.teamId, req.user);
    const analytics = await buildTeamAnalytics(team);
    return res.json(analytics);
  } catch (err) {
    next(err);
  }
}

export async function getTeamActivity(req, res, next) {
  try {
    await getAuthorizedTeam(req.params.teamId, req.user);
    const limit = Math.min(Number(req.query.limit) || 50, 200);

    const filter = { team: req.params.teamId };
    if (req.query.actorId) {
      filter.actor = req.query.actorId;
    }
    if (req.query.action) {
      filter.action = req.query.action;
    }

    const activities = await ActivityLog.find(filter)
      .populate('actor', 'name email role avatarColor')
      .populate('task', 'title status')
      .sort({ createdAt: -1 })
      .limit(limit);

    return res.json({ activities });
  } catch (err) {
    next(err);
  }
}
