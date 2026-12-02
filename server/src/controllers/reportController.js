import Task from '../models/Task.js';
import ActivityLog from '../models/ActivityLog.js';
import { getAuthorizedTeam } from '../utils/teamAccess.js';
import { buildTeamAnalytics, CONTRIBUTION_DISCLAIMER } from './analyticsController.js';

function escapeCsv(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export async function getTeamReport(req, res, next) {
  try {
    const team = await getAuthorizedTeam(req.params.teamId, req.user);
    const analytics = await buildTeamAnalytics(team);

    const tasks = await Task.find({ team: team._id })
      .populate('assignedTo', 'name email rollNumber')
      .populate('submissions.submittedBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    const recentActivity = await ActivityLog.find({ team: team._id })
      .populate('actor', 'name role')
      .sort({ createdAt: -1 })
      .limit(25)
      .lean();

    return res.json({
      generatedAt: new Date().toISOString(),
      generatedBy: {
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
      disclaimer: CONTRIBUTION_DISCLAIMER,
      team: {
        _id: team._id,
        name: team.name,
        projectTitle: team.projectTitle,
        courseCode: team.courseCode,
        inviteCode: team.inviteCode,
      },
      summary: analytics.summary,
      memberReports: analytics.members.map((member) => ({
        ...member,
        tasks: tasks
          .filter((t) => t.assignedTo?._id?.toString() === member.userId)
          .map((t) => ({
            _id: t._id,
            title: t.title,
            status: t.status,
            priority: t.priority,
            dueDate: t.dueDate,
            completedAt: t.completedAt,
            submissionsCount: t.submissions?.length || 0,
            proofFiles: (t.submissions || []).flatMap((s) =>
              (s.files || []).map((f) => ({
                name: f.originalName,
                url: f.url,
                submittedAt: s.submittedAt,
              }))
            ),
          })),
      })),
      recentActivity,
    });
  } catch (err) {
    next(err);
  }
}

export async function exportTeamReportCsv(req, res, next) {
  try {
    const team = await getAuthorizedTeam(req.params.teamId, req.user);
    const analytics = await buildTeamAnalytics(team);

    const headers = [
      'Student Name',
      'Email',
      'Roll Number',
      'Team Role',
      'Assigned Tasks',
      'Completed Tasks',
      'Ongoing Tasks',
      'Pending Tasks',
      'Completion Rate (%)',
      'Share of Completed Tasks (%)',
      'Work Submissions',
      'Proof Files Uploaded',
    ];

    const rows = analytics.members.map((m) =>
      [
        m.name,
        m.email,
        m.rollNumber || '-',
        m.teamRole,
        m.assignedTasks,
        m.completedTasks,
        m.ongoingTasks,
        m.pendingTasks,
        m.completionRate,
        m.completedSharePct,
        m.submissionCount,
        m.proofFileCount,
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csvLines = [
      `# TeamProof Contribution Report - ${team.name} (${team.projectTitle})`,
      `# Generated: ${new Date().toISOString()}`,
      `# Notice: ${CONTRIBUTION_DISCLAIMER}`,
      headers.join(','),
      ...rows,
    ];

    const safeSlug = team.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="teamproof-report-${safeSlug}.csv"`
    );
    return res.send(csvLines.join('\n'));
  } catch (err) {
    next(err);
  }
}
