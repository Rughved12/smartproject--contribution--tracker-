import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, KeyRound, Plus, Users } from 'lucide-react';
import Layout from '../components/Layout';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function TeamsPage() {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scopeAll, setScopeAll] = useState(user?.role === 'faculty');

  const [showCreate, setShowCreate] = useState(false);
  const [newTeam, setNewTeam] = useState({
    name: '',
    projectTitle: '',
    courseCode: '',
    description: '',
  });

  const [inviteCode, setInviteCode] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  async function loadTeams(all = scopeAll) {
    setLoading(true);
    try {
      const res = await api.get('/teams', {
        params: user?.role === 'faculty' && all ? { scope: 'all' } : {},
      });
      setTeams(res.data.teams || []);
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to load teams.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTeams(scopeAll);
  }, [scopeAll]);

  async function handleCreateTeam(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      await api.post('/teams', newTeam);
      setNewTeam({ name: '', projectTitle: '', courseCode: '', description: '' });
      setShowCreate(false);
      setFeedback({ type: 'success', text: 'Team created successfully!' });
      loadTeams(scopeAll);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to create team.',
      });
    }
  }

  async function handleJoinByCode(e) {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setFeedback({ type: '', text: '' });
    try {
      const res = await api.post('/teams/join', { inviteCode: inviteCode.trim() });
      setInviteCode('');
      setFeedback({
        type: 'success',
        text: `Joined "${res.data.team.name}"!`,
      });
      loadTeams(scopeAll);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not join team with that code.',
      });
    }
  }

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Your Project Teams</h1>
          <p className="text-sm text-slate-600 mt-1">
            Organize 3–5 member college groups, assign tasks, and track contributions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user?.role === 'faculty' && (
            <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={scopeAll}
                onChange={(e) => setScopeAll(e.target.checked)}
                className="rounded border-slate-300 text-brand-600"
              />
              Show all department teams
            </label>
          )}
          <button
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            New Team
          </button>
        </div>
      </div>

      {feedback.text && (
        <div
          className={`mb-5 rounded-xl px-4 py-3 text-sm ${
            feedback.type === 'error'
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Join by Invite Code + Create Team Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
        <form
          onSubmit={handleJoinByCode}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
            <KeyRound className="h-4 w-4 text-brand-600" />
            Join Team with Invite Code
          </div>
          <p className="text-xs text-slate-500 mb-3">
            Enter a code shared by your team lead (e.g., <code className="font-semibold">TP-DEMO04</code>).
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="TP-XXXXXX"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-brand-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Join
            </button>
          </div>
        </form>

        {showCreate && (
          <form
            onSubmit={handleCreateTeam}
            className="lg:col-span-2 rounded-2xl border border-brand-200 bg-white p-5 shadow-sm"
          >
            <h2 className="text-base font-bold text-slate-900 mb-3">Create New Project Team</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
              <input
                type="text"
                placeholder="Team Name (e.g., Group 4)"
                value={newTeam.name}
                onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                required
              />
              <input
                type="text"
                placeholder="Project Title"
                value={newTeam.projectTitle}
                onChange={(e) => setNewTeam({ ...newTeam, projectTitle: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                required
              />
              <input
                type="text"
                placeholder="Course Code (e.g., CS402)"
                value={newTeam.courseCode}
                onChange={(e) => setNewTeam({ ...newTeam, courseCode: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Brief project scope or description..."
                value={newTeam.description}
                onChange={(e) => setNewTeam({ ...newTeam, description: e.target.value })}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Create Team
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Team List */}
      {loading ? (
        <div className="text-sm text-slate-500">Loading teams...</div>
      ) : teams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-400 mb-3" />
          <h3 className="text-base font-semibold text-slate-900">No teams yet</h3>
          <p className="text-sm text-slate-500 mt-1">
            Create a new project team or join an existing group using an invite code.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {teams.map((team) => {
            const stats = team.taskStats || { total: 0, completed: 0, ongoing: 0, pending: 0 };
            const pct = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
            const studentCount = team.members.filter(
              (m) => m.teamRole !== 'faculty' && m.user?.role !== 'faculty'
            ).length;

            return (
              <div
                key={team._id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-brand-300 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
                      {team.courseCode || 'Project'}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                      {team.inviteCode}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-slate-900">{team.name}</h3>
                  <p className="text-sm font-medium text-slate-700">{team.projectTitle}</p>
                  {team.description && (
                    <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">{team.description}</p>
                  )}

                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-slate-600 mb-1">
                      <span>
                        {stats.completed}/{stats.total} tasks completed
                      </span>
                      <span className="font-semibold">{pct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-xs font-medium text-slate-500">
                    {studentCount} student{studentCount === 1 ? '' : 's'}
                  </span>
                  <div className="flex items-center gap-3">
                    <Link
                      to={`/teams/${team._id}/analytics`}
                      className="text-xs font-semibold text-slate-600 hover:text-brand-600"
                    >
                      Analytics
                    </Link>
                    <Link
                      to={`/teams/${team._id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
                    >
                      Open
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
