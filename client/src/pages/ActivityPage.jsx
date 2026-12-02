import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { History } from 'lucide-react';
import Layout from '../components/Layout';
import api from '../api/client';

const ACTION_LABEL = {
  team_created: 'Team Created',
  member_joined: 'Member Joined',
  member_invited: 'Member Invited',
  task_created: 'Task Assigned',
  task_updated: 'Task Updated',
  task_status_changed: 'Status Changed',
  work_submitted: 'Work Submitted',
  task_deleted: 'Task Deleted',
};

const ACTION_COLOR = {
  team_created: 'bg-indigo-100 text-indigo-700',
  member_joined: 'bg-teal-100 text-teal-700',
  member_invited: 'bg-slate-100 text-slate-700',
  task_created: 'bg-blue-100 text-blue-700',
  task_updated: 'bg-slate-100 text-slate-700',
  task_status_changed: 'bg-amber-100 text-amber-800',
  work_submitted: 'bg-emerald-100 text-emerald-800',
  task_deleted: 'bg-rose-100 text-rose-700',
};

export default function ActivityPage() {
  const { teamId } = useParams();
  const [team, setTeam] = useState(null);
  const [activities, setActivities] = useState([]);
  const [actionFilter, setActionFilter] = useState('');
  const [actorFilter, setActorFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/teams/${teamId}`).then((res) => setTeam(res.data.team));
  }, [teamId]);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (actionFilter) params.action = actionFilter;
    if (actorFilter) params.actorId = actorFilter;

    api
      .get(`/analytics/team/${teamId}/activity`, { params })
      .then((res) => setActivities(res.data.activities || []))
      .finally(() => setLoading(false));
  }, [teamId, actionFilter, actorFilter]);

  return (
    <Layout teamName={team?.name}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Activity History</h1>
          <p className="text-sm text-slate-600 mt-1">
            Chronological audit trail of task assignments, status updates, and work submissions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none"
          >
            <option value="">All Actions</option>
            {Object.entries(ACTION_LABEL).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={actorFilter}
            onChange={(e) => setActorFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none"
          >
            <option value="">All Members</option>
            {team?.members?.map((m) => (
              <option key={m.user._id} value={m.user._id}>
                {m.user.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">Loading activity history...</div>
      ) : activities.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <History className="mx-auto h-9 w-9 text-slate-400 mb-2" />
          <p className="text-sm text-slate-500">No activity recorded for the selected filters.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-sm">
          {activities.map((item) => (
            <div key={item._id} className="flex items-start justify-between gap-4 px-5 py-4">
              <div className="flex items-start gap-3">
                <div
                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: item.actor?.avatarColor || '#4f46e5' }}
                >
                  {item.actor?.name?.charAt(0) || '?'}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {item.actor?.name || 'System'}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        ACTION_COLOR[item.action] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {ACTION_LABEL[item.action] || item.action}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-700">{item.summary}</p>
                </div>
              </div>
              <span className="shrink-0 text-xs text-slate-400">
                {new Date(item.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
