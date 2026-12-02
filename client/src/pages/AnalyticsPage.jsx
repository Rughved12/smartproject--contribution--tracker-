import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { BarChart3, CheckCircle2, FileCheck2, Layers, Users } from 'lucide-react';
import Layout from '../components/Layout';
import DisclaimerBanner from '../components/DisclaimerBanner';
import ContributionCharts from '../components/ContributionCharts';
import api from '../api/client';

export default function AnalyticsPage() {
  const { teamId } = useParams();
  const [team, setTeam] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.get(`/teams/${teamId}`), api.get(`/analytics/team/${teamId}`)])
      .then(([teamRes, analyticsRes]) => {
        setTeam(teamRes.data.team);
        setAnalytics(analyticsRes.data);
      })
      .finally(() => setLoading(false));
  }, [teamId]);

  const summary = analytics?.summary || {};
  const members = analytics?.members || [];

  return (
    <Layout teamName={team?.name}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Contribution Analytics Dashboard
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Visual breakdown of task allocation, completion velocity, and proof submissions per member.
        </p>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">Computing contribution analytics...</div>
      ) : !analytics ? (
        <div className="text-sm text-red-600">Unable to load analytics.</div>
      ) : (
        <div className="space-y-6">
          <DisclaimerBanner text={analytics.disclaimer} />

          {/* Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Total Tasks</span>
                <Layers className="h-4 w-4 text-brand-600" />
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">{summary.totalTasks}</div>
              <div className="mt-1 text-xs text-slate-500">
                {summary.ongoingTasks} ongoing · {summary.pendingTasks} pending
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Completed Tasks</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">
                {summary.completedTasks}{' '}
                <span className="text-sm font-semibold text-emerald-600">
                  ({summary.overallCompletionRate}%)
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-500">Overall project completion rate</div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Work Proofs Submitted</span>
                <FileCheck2 className="h-4 w-4 text-indigo-600" />
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">
                {summary.totalSubmissions}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {summary.totalProofFiles} uploaded screenshot/doc files
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Completion Spread</span>
                <Users className="h-4 w-4 text-amber-600" />
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">
                {summary.completionSpread} tasks
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Gap between highest & lowest completed member
              </div>
            </div>
          </div>

          {/* Recharts Grid */}
          <ContributionCharts analytics={analytics} />

          {/* Individual Breakdown Table */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
              <BarChart3 className="h-5 w-5 text-brand-600" />
              <h2 className="text-base font-bold text-slate-900">
                Individual Contribution Summary
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">Assigned Tasks</th>
                    <th className="px-5 py-3">Completed Tasks</th>
                    <th className="px-5 py-3">Ongoing</th>
                    <th className="px-5 py-3">Pending</th>
                    <th className="px-5 py-3">Completion Rate</th>
                    <th className="px-5 py-3">Proof Submissions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {members.map((m) => (
                    <tr key={m.userId} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: m.avatarColor || '#4f46e5' }}
                          >
                            {m.name.charAt(0)}
                          </span>
                          <div>
                            <div className="font-semibold text-slate-900">{m.name}</div>
                            <div className="text-xs text-slate-500">
                              {m.rollNumber || m.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-800">{m.assignedTasks}</td>
                      <td className="px-5 py-3.5 font-bold text-emerald-700">{m.completedTasks}</td>
                      <td className="px-5 py-3.5 text-blue-700">{m.ongoingTasks}</td>
                      <td className="px-5 py-3.5 text-amber-700">{m.pendingTasks}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-brand-600"
                              style={{ width: `${m.completionRate}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-700">
                            {m.completionRate}%
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">
                        {m.submissionCount} ({m.proofFileCount} files)
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
