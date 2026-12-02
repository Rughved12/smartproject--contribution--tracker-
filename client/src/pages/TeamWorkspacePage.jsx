import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  FileText,
  Paperclip,
  Plus,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import Layout from '../components/Layout';
import TaskModal from '../components/TaskModal';
import SubmissionModal from '../components/SubmissionModal';
import api from '../api/client';

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-800',
  ongoing: 'bg-blue-100 text-blue-800',
  completed: 'bg-emerald-100 text-emerald-800',
};

const PRIORITY_BADGE = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-indigo-50 text-indigo-700',
  high: 'bg-rose-100 text-rose-700',
};

export default function TeamWorkspacePage() {
  const { teamId } = useParams();
  const [team, setTeam] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState('all');
  const [memberFilter, setMemberFilter] = useState('all');

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submissionTask, setSubmissionTask] = useState(null);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteMsg, setInviteMsg] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  async function fetchWorkspace() {
    setLoading(true);
    try {
      const [teamRes, tasksRes] = await Promise.all([
        api.get(`/teams/${teamId}`),
        api.get(`/tasks/team/${teamId}`),
      ]);
      setTeam(teamRes.data.team);
      setTasks(tasksRes.data.tasks || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWorkspace();
  }, [teamId]);

  async function handleSaveTask(payload) {
    if (editingTask) {
      await api.patch(`/tasks/${editingTask._id}`, payload);
    } else {
      await api.post(`/tasks/team/${teamId}`, payload);
    }
    setEditingTask(null);
    await fetchWorkspace();
  }

  async function handleStatusChange(taskId, nextStatus) {
    await api.patch(`/tasks/${taskId}`, { status: nextStatus });
    await fetchWorkspace();
  }

  async function handleDeleteTask(taskId) {
    if (!window.confirm('Delete this task?')) return;
    await api.delete(`/tasks/${taskId}`);
    await fetchWorkspace();
  }

  async function handleWorkSubmit(taskId, formData) {
    await api.post(`/tasks/${taskId}/submissions`, formData);
    await fetchWorkspace();
  }

  async function handleInviteMember(e) {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviteMsg('');
    try {
      const res = await api.post(`/teams/${teamId}/invite`, { email: inviteEmail.trim() });
      setTeam(res.data.team);
      setInviteEmail('');
      setInviteMsg(
        res.data.addedDirectly
          ? 'Member added directly to the team!'
          : `Invite recorded. Share team code ${res.data.team.inviteCode} with them.`
      );
    } catch (err) {
      setInviteMsg(err.response?.data?.message || 'Failed to invite member.');
    }
  }

  function copyInviteCode() {
    if (!team?.inviteCode) return;
    navigator.clipboard.writeText(team.inviteCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  }

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (memberFilter !== 'all' && t.assignedTo?._id !== memberFilter) return false;
    return true;
  });

  const counts = {
    all: tasks.length,
    pending: tasks.filter((t) => t.status === 'pending').length,
    ongoing: tasks.filter((t) => t.status === 'ongoing').length,
    completed: tasks.filter((t) => t.status === 'completed').length,
  };

  return (
    <Layout teamName={team?.name}>
      {loading && !team ? (
        <div className="text-sm text-slate-500">Loading workspace...</div>
      ) : !team ? (
        <div className="text-sm text-red-600">Unable to load team workspace.</div>
      ) : (
        <>
          {/* Team Header & Roster */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  {team.courseCode && (
                    <span className="rounded-md bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                      {team.courseCode}
                    </span>
                  )}
                  <button
                    onClick={copyInviteCode}
                    className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-200"
                    title="Copy team invite code"
                  >
                    Code: {team.inviteCode}
                    <Copy className="h-3 w-3" />
                    {copiedCode && <span className="text-emerald-600 font-sans">Copied!</span>}
                  </button>
                </div>
                <h1 className="text-2xl font-bold text-slate-900">{team.name}</h1>
                <p className="text-sm text-slate-600">{team.projectTitle}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <form onSubmit={handleInviteMember} className="flex items-center gap-2">
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="Invite member by email..."
                    className="w-52 rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Invite
                  </button>
                </form>

                <button
                  onClick={() => {
                    setEditingTask(null);
                    setTaskModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  <Plus className="h-4 w-4" />
                  Assign Task
                </button>
              </div>
            </div>

            {inviteMsg && (
              <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                {inviteMsg}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-400 mr-1">
                Members:
              </span>
              {team.members.map((m) => (
                <div
                  key={m.user._id}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: m.user.avatarColor || '#4f46e5' }}
                  />
                  <span className="font-medium text-slate-800">{m.user.name}</span>
                  <span className="text-[10px] uppercase font-semibold text-slate-500">
                    {m.teamRole}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-1.5">
              {['all', 'pending', 'ongoing', 'completed'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    statusFilter === tab
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tab} ({counts[tab]})
                </button>
              ))}
            </div>

            <select
              value={memberFilter}
              onChange={(e) => setMemberFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none"
            >
              <option value="all">All team members</option>
              {team.members
                .filter((m) => m.teamRole !== 'faculty' && m.user.role !== 'faculty')
                .map((m) => (
                  <option key={m.user._id} value={m.user._id}>
                    {m.user.name}
                  </option>
                ))}
            </select>
          </div>

          {/* Task List */}
          {filteredTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No tasks match the current filter. Assign a new task to get started!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTasks.map((task) => (
                <div
                  key={task._id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                            STATUS_BADGE[task.status]
                          }`}
                        >
                          {task.status}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                            PRIORITY_BADGE[task.priority]
                          }`}
                        >
                          {task.priority} priority
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingTask(task);
                            setTaskModalOpen(true);
                          }}
                          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          title="Edit task"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task._id)}
                          className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          title="Delete task"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-slate-900">{task.title}</h3>
                    {task.description && (
                      <p className="mt-1 text-xs text-slate-600">{task.description}</p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <div className="flex items-center gap-2">
                        <span
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white"
                          style={{ backgroundColor: task.assignedTo?.avatarColor || '#4f46e5' }}
                        >
                          {task.assignedTo?.name?.charAt(0) || '?'}
                        </span>
                        <span className="font-medium text-slate-800">
                          {task.assignedTo?.name || 'Unassigned'}
                        </span>
                      </div>
                      {task.dueDate && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          Due {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    {/* Submitted Proofs */}
                    {task.submissions?.length > 0 && (
                      <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                          <Paperclip className="h-3.5 w-3.5 text-brand-600" />
                          Work Submissions ({task.submissions.length})
                        </div>
                        {task.submissions.map((sub) => (
                          <div
                            key={sub._id}
                            className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs"
                          >
                            <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                              <span className="font-medium text-slate-700">
                                {sub.submittedBy?.name || 'Member'}
                              </span>
                              <span>{new Date(sub.submittedAt).toLocaleDateString()}</span>
                            </div>
                            {sub.note && <p className="text-slate-700 mb-1.5">{sub.note}</p>}
                            {sub.externalUrl && (
                              <a
                                href={sub.externalUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-brand-600 hover:underline mr-3"
                              >
                                <ExternalLink className="h-3 w-3" />
                                Reference Link
                              </a>
                            )}
                            {sub.files?.length > 0 && (
                              <div className="mt-1.5 flex flex-wrap gap-2">
                                {sub.files.map((file, idx) => (
                                  <a
                                    key={`${file.url}-${idx}`}
                                    href={file.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-brand-400 hover:text-brand-700"
                                  >
                                    <FileText className="h-3 w-3" />
                                    {file.originalName}
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-medium text-slate-500">Status:</label>
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task._id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="ongoing">Ongoing</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>

                    <button
                      onClick={() => setSubmissionTask(task)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      {task.status === 'completed' ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      Submit Proof
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <TaskModal
            isOpen={taskModalOpen}
            onClose={() => {
              setTaskModalOpen(false);
              setEditingTask(null);
            }}
            onSave={handleSaveTask}
            members={team.members}
            initialTask={editingTask}
          />

          <SubmissionModal
            task={submissionTask}
            isOpen={Boolean(submissionTask)}
            onClose={() => setSubmissionTask(null)}
            onSubmit={handleWorkSubmit}
          />
        </>
      )}
    </Layout>
  );
}
