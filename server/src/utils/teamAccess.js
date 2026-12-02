import Team from '../models/Team.js';

/**
 * Verify that the given user belongs to the team (or is a faculty reviewer
 * attached to the team) and return the populated Team document.
 */
export async function getAuthorizedTeam(teamId, user) {
  const team = await Team.findById(teamId)
    .populate('members.user', 'name email role department rollNumber avatarColor')
    .populate('createdBy', 'name email role');

  if (!team) {
    const err = new Error('Team not found');
    err.statusCode = 404;
    throw err;
  }

  const isMember = team.members.some(
    (m) => m.user && m.user._id.toString() === user._id.toString()
  );

  if (!isMember && user.role !== 'faculty') {
    const err = new Error('You do not have access to this team');
    err.statusCode = 403;
    throw err;
  }

  return team;
}

/**
 * Filter team members to active student contributors (excluding faculty advisors).
 */
export function getContributorMembers(team) {
  return team.members.filter(
    (m) => m.user && m.teamRole !== 'faculty' && m.user.role !== 'faculty'
  );
}
