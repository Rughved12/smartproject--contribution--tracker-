import ActivityLog from '../models/ActivityLog.js';

/**
 * Record an immutable team activity entry.
 */
export async function logActivity({ teamId, actorId, action, summary, taskId = null, metadata = {} }) {
  return ActivityLog.create({
    team: teamId,
    actor: actorId,
    action,
    task: taskId,
    summary,
    metadata,
  });
}
