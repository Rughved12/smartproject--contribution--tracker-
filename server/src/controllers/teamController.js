import Team from '../models/Team.js';
import User from '../models/User.js';
import Task from '../models/Task.js';
import { generateUniqueInviteCode } from '../utils/inviteCode.js';
import { logActivity } from '../utils/activityLogger.js';
import { getAuthorizedTeam } from '../utils/teamAccess.js';

export async function createTeam(req, res, next) {
  try {
    const { name, projectTitle, courseCode, description } = req.body;
    if (!name || !projectTitle) {
      return res.status(400).json({ message: 'Team name and project title are required' });
    }

    const inviteCode = await generateUniqueInviteCode();
    const initialRole = req.user.role === 'faculty' ? 'faculty' : 'lead';

    const team = await Team.create({
      name: name.trim(),
      projectTitle: projectTitle.trim(),
      courseCode: courseCode?.trim() || '',
      description: description?.trim() || '',
      inviteCode,
      createdBy: req.user._id,
      members: [{ user: req.user._id, teamRole: initialRole }],
    });

    await logActivity({
      teamId: team._id,
      actorId: req.user._id,
      action: 'team_created',
      summary: `${req.user.name} created team "${team.name}" (${team.inviteCode})`,
    });

    const populated = await getAuthorizedTeam(team._id, req.user);
    return res.status(201).json({ team: populated });
  } catch (err) {
    next(err);
  }
}

export async function listMyTeams(req, res, next) {
  try {
    // Faculty can view teams they belong to as well as all teams when ?scope=all
    const query =
      req.user.role === 'faculty' && req.query.scope === 'all'
        ? {}
        : { 'members.user': req.user._id };

    const teams = await Team.find(query)
      .populate('members.user', 'name email role department rollNumber avatarColor')
      .sort({ updatedAt: -1 });

    // Attach quick task counts for each team card
    const teamIds = teams.map((t) => t._id);
    const taskCounts = await Task.aggregate([
      { $match: { team: { $in: teamIds } } },
      {
        $group: {
          _id: '$team',
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          ongoing: { $sum: { $cond: [{ $eq: ['$status', 'ongoing'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
        },
      },
    ]);

    const countMap = new Map(taskCounts.map((c) => [c._id.toString(), c]));
    const enriched = teams.map((t) => ({
      ...t.toObject(),
      taskStats: countMap.get(t._id.toString()) || {
        total: 0,
        completed: 0,
        ongoing: 0,
        pending: 0,
      },
    }));

    return res.json({ teams: enriched });
  } catch (err) {
    next(err);
  }
}

export async function getTeamById(req, res, next) {
  try {
    const team = await getAuthorizedTeam(req.params.teamId, req.user);
    return res.json({ team });
  } catch (err) {
    next(err);
  }
}

export async function joinByInviteCode(req, res, next) {
  try {
    const { inviteCode } = req.body;
    if (!inviteCode) {
      return res.status(400).json({ message: 'Invite code is required' });
    }

    const team = await Team.findOne({ inviteCode: inviteCode.trim().toUpperCase() });
    if (!team) {
      return res.status(404).json({ message: 'No team found with that invite code' });
    }

    const alreadyMember = team.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (alreadyMember) {
      const populated = await getAuthorizedTeam(team._id, req.user);
      return res.json({ team: populated, message: 'Already a member of this team' });
    }

    const teamRole = req.user.role === 'faculty' ? 'faculty' : 'member';
    team.members.push({ user: req.user._id, teamRole });
    team.pendingInvites = team.pendingInvites.filter(
      (inv) => inv.email !== req.user.email
    );
    await team.save();

    await logActivity({
      teamId: team._id,
      actorId: req.user._id,
      action: 'member_joined',
      summary: `${req.user.name} joined the team using invite code ${team.inviteCode}`,
    });

    const populated = await getAuthorizedTeam(team._id, req.user);
    return res.json({ team: populated });
  } catch (err) {
    next(err);
  }
}

export async function inviteMemberByEmail(req, res, next) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const team = await getAuthorizedTeam(req.params.teamId, req.user);
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      const alreadyInTeam = team.members.some(
        (m) => m.user._id.toString() === existingUser._id.toString()
      );
      if (alreadyInTeam) {
        return res.status(409).json({ message: 'User is already a member of this team' });
      }

      const teamRole = existingUser.role === 'faculty' ? 'faculty' : 'member';
      team.members.push({ user: existingUser._id, teamRole });
      team.pendingInvites = team.pendingInvites.filter(
        (inv) => inv.email !== normalizedEmail
      );
      await team.save();

      await logActivity({
        teamId: team._id,
        actorId: req.user._id,
        action: 'member_joined',
        summary: `${req.user.name} added ${existingUser.name} (${existingUser.email}) to the team`,
      });

      const updated = await getAuthorizedTeam(team._id, req.user);
      return res.json({ team: updated, addedDirectly: true });
    }

    const alreadyInvited = team.pendingInvites.some((inv) => inv.email === normalizedEmail);
    if (!alreadyInvited) {
      team.pendingInvites.push({ email: normalizedEmail, invitedBy: req.user._id });
      await team.save();

      await logActivity({
        teamId: team._id,
        actorId: req.user._id,
        action: 'member_invited',
        summary: `${req.user.name} invited ${normalizedEmail} (share code ${team.inviteCode})`,
      });
    }

    const updated = await getAuthorizedTeam(team._id, req.user);
    return res.json({ team: updated, addedDirectly: false });
  } catch (err) {
    next(err);
  }
}
