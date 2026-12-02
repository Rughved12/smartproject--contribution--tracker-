import Task from '../models/Task.js';
import { uploadProofFile } from '../config/cloudinary.js';
import { logActivity } from '../utils/activityLogger.js';
import { getAuthorizedTeam } from '../utils/teamAccess.js';

function populateTaskQuery(query) {
  return query
    .populate('assignedTo', 'name email role avatarColor rollNumber')
    .populate('createdBy', 'name email role')
    .populate('completedBy', 'name email role')
    .populate('submissions.submittedBy', 'name email role avatarColor');
}

export async function listTeamTasks(req, res, next) {
  try {
    await getAuthorizedTeam(req.params.teamId, req.user);

    const filter = { team: req.params.teamId };
    if (req.query.status && ['pending', 'ongoing', 'completed'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.assignedTo) {
      filter.assignedTo = req.query.assignedTo;
    }
    if (req.query.priority && ['low', 'medium', 'high'].includes(req.query.priority)) {
      filter.priority = req.query.priority;
    }

    const tasks = await populateTaskQuery(Task.find(filter).sort({ createdAt: -1 }));
    return res.json({ tasks });
  } catch (err) {
    next(err);
  }
}

export async function createTask(req, res, next) {
  try {
    const team = await getAuthorizedTeam(req.params.teamId, req.user);
    const { title, description, assignedTo, priority, dueDate, status } = req.body;

    if (!title || !assignedTo) {
      return res.status(400).json({ message: 'Task title and assignee are required' });
    }

    const assigneeMember = team.members.find(
      (m) => m.user && m.user._id.toString() === assignedTo.toString()
    );
    if (!assigneeMember) {
      return res.status(400).json({ message: 'Assignee must be a member of this team' });
    }

    const initialStatus = ['pending', 'ongoing', 'completed'].includes(status)
      ? status
      : 'pending';

    const task = await Task.create({
      team: team._id,
      title: title.trim(),
      description: description?.trim() || '',
      assignedTo,
      createdBy: req.user._id,
      status: initialStatus,
      priority: ['low', 'medium', 'high'].includes(priority) ? priority : 'medium',
      dueDate: dueDate ? new Date(dueDate) : null,
      startedAt: initialStatus === 'ongoing' ? new Date() : null,
      completedAt: initialStatus === 'completed' ? new Date() : null,
      completedBy: initialStatus === 'completed' ? req.user._id : null,
    });

    await logActivity({
      teamId: team._id,
      actorId: req.user._id,
      action: 'task_created',
      taskId: task._id,
      summary: `${req.user.name} assigned "${task.title}" to ${assigneeMember.user.name}`,
      metadata: {
        assigneeName: assigneeMember.user.name,
        priority: task.priority,
        status: task.status,
      },
    });

    const populated = await populateTaskQuery(Task.findById(task._id));
    return res.status(201).json({ task: populated });
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const team = await getAuthorizedTeam(task.team, req.user);
    const prevStatus = task.status;
    const prevAssignee = task.assignedTo.toString();

    const { title, description, assignedTo, priority, dueDate, status } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (priority && ['low', 'medium', 'high'].includes(priority)) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;

    if (assignedTo && assignedTo.toString() !== prevAssignee) {
      const validMember = team.members.find(
        (m) => m.user && m.user._id.toString() === assignedTo.toString()
      );
      if (!validMember) {
        return res.status(400).json({ message: 'New assignee must be a team member' });
      }
      task.assignedTo = assignedTo;
    }

    if (status && ['pending', 'ongoing', 'completed'].includes(status)) {
      task.status = status;
      if (status === 'ongoing' && !task.startedAt) {
        task.startedAt = new Date();
      }
      if (status === 'completed' && prevStatus !== 'completed') {
        task.completedAt = new Date();
        task.completedBy = req.user._id;
      } else if (status !== 'completed' && prevStatus === 'completed') {
        task.completedAt = null;
        task.completedBy = null;
      }
    }

    await task.save();

    if (status && status !== prevStatus) {
      await logActivity({
        teamId: team._id,
        actorId: req.user._id,
        action: 'task_status_changed',
        taskId: task._id,
        summary: `${req.user.name} moved "${task.title}" from ${prevStatus} to ${status}`,
        metadata: { from: prevStatus, to: status },
      });
    } else {
      await logActivity({
        teamId: team._id,
        actorId: req.user._id,
        action: 'task_updated',
        taskId: task._id,
        summary: `${req.user.name} updated task "${task.title}"`,
      });
    }

    const populated = await populateTaskQuery(Task.findById(task._id));
    return res.json({ task: populated });
  } catch (err) {
    next(err);
  }
}

export async function submitWork(req, res, next) {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const team = await getAuthorizedTeam(task.team, req.user);
    const { note, externalUrl, markCompleted } = req.body;
    const files = req.files || [];

    if (!files.length && !note?.trim() && !externalUrl?.trim()) {
      return res.status(400).json({
        message: 'Please attach at least one file, link, or work note',
      });
    }

    const uploadedFiles = await Promise.all(files.map((f) => uploadProofFile(f)));

    task.submissions.push({
      submittedBy: req.user._id,
      note: note?.trim() || '',
      externalUrl: externalUrl?.trim() || '',
      files: uploadedFiles,
      submittedAt: new Date(),
    });

    const shouldComplete = markCompleted === true || markCompleted === 'true';
    const prevStatus = task.status;

    if (shouldComplete && task.status !== 'completed') {
      task.status = 'completed';
      task.completedAt = new Date();
      task.completedBy = req.user._id;
    } else if (task.status === 'pending') {
      task.status = 'ongoing';
      task.startedAt = task.startedAt || new Date();
    }

    await task.save();

    await logActivity({
      teamId: team._id,
      actorId: req.user._id,
      action: 'work_submitted',
      taskId: task._id,
      summary: `${req.user.name} submitted proof of work (${uploadedFiles.length} file${
        uploadedFiles.length === 1 ? '' : 's'
      }) for "${task.title}"`,
      metadata: {
        fileCount: uploadedFiles.length,
        hasNote: Boolean(note?.trim()),
        hasLink: Boolean(externalUrl?.trim()),
      },
    });

    if (task.status !== prevStatus) {
      await logActivity({
        teamId: team._id,
        actorId: req.user._id,
        action: 'task_status_changed',
        taskId: task._id,
        summary: `${req.user.name} moved "${task.title}" from ${prevStatus} to ${task.status}`,
        metadata: { from: prevStatus, to: task.status },
      });
    }

    const populated = await populateTaskQuery(Task.findById(task._id));
    return res.status(201).json({ task: populated });
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req, res, next) {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const team = await getAuthorizedTeam(task.team, req.user);
    const title = task.title;
    await task.deleteOne();

    await logActivity({
      teamId: team._id,
      actorId: req.user._id,
      action: 'task_deleted',
      summary: `${req.user.name} deleted task "${title}"`,
    });

    return res.json({ message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
}
