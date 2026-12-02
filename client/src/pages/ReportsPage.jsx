import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import Layout from '../components/Layout';
import DisclaimerBanner from '../components/DisclaimerBanner';
import api from '../api/client';

export default function ReportsPage() {
  const { teamId } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedStudentId, setSelectedStudentId] = useState('all');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/reports/team/${teamId}`)
      .then((res) => setReport(res.data))
      .finally(() => setLoading(false));
  }, [teamId]);

  async function handleDownloadCsv() {
    const res = await api.get(`/reports/team/${teamId}/csv`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `teamproof-report-${teamId}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }

  function handleDownloadJson() {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `teamproof-report-${teamId}.json`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }

  const visibleMembers =
    report?.memberReports?.filter(
      (m) => selectedStudentId === 'all' || m.userId === selectedStudentId
    ) || [];

  return (
    <Layout teamName={report?.team?.name}>
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Individual Contribution Reports</h1>
          <p className="text-sm text-slate-600 mt-1">
            Generate printable or downloadable contribution summaries for faculty grading and team reviews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="all">All Team Members</option>
            {report?.memberReports?.map((m) => (
              <option key={m.userId} value={m.userId}>
                {m.name}
              </option>
            ))}
          </select>

          <button
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            Export CSV
          </button>

          <button
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4 text-indigo-600" />
            Export JSON
          </button>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">Generating report...</div>
      ) : !report ? (
        <div className="text-sm text-red-600">Unable to load report.</div>
      ) : (
        <div className="space-y-6">
          {/* Printable Report Header */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4 mb-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                  TeamProof Official Contribution Report
                </div>
                <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                  {report.team.name} — {report.team.projectTitle}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Course: {report.team.courseCode || 'N/A'} · Invite Code: {report.team.inviteCode}
                </p>
              </div>
              <div className="text-xs text-slate-500 sm:text-right">
                <div>Generated: {new Date(report.generatedAt).toLocaleString()}</div>
                <div>Requested by: {report.generatedBy.name}</div>
              </div>
            </div>

            <DisclaimerBanner text={report.disclaimer} />
          </div>

          {/* Per-Student Detailed Cards */}
          {visibleMembers.map((member) => (
            <div
              key={member.userId}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm break-inside-avoid"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{ backgroundColor: member.avatarColor || '#4f46e5' }}
                  >
                    {member.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{member.name}</h3>
                    <p className="text-xs text-slate-500">
                      {member.email} {member.rollNumber ? `· Roll No: ${member.rollNumber}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 text-center">
                  <div className="rounded-xl bg-slate-50 px-3.5 py-2">
                    <div className="text-[11px] text-slate-500">Assigned</div>
                    <div className="text-base font-bold text-slate-900">{member.assignedTasks}</div>
                  </div>
                  <div className="rounded-xl bg-emerald-50 px-3.5 py-2">
                    <div className="text-[11px] text-emerald-700">Completed</div>
                    <div className="text-base font-bold text-emerald-800">{member.completedTasks}</div>
                  </div>
                  <div className="rounded-xl bg-indigo-50 px-3.5 py-2">
                    <div className="text-[11px] text-indigo-700">Completion</div>
                    <div className="text-base font-bold text-indigo-800">{member.completionRate}%</div>
                  </div>
                  <div className="rounded-xl bg-amber-50 px-3.5 py-2">
                    <div className="text-[11px] text-amber-800">Proofs</div>
                    <div className="text-base font-bold text-amber-900">{member.submissionCount}</div>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
                  Assigned Tasks & Verification Artifacts
                </h4>
                {member.tasks.length === 0 ? (
                  <p className="text-xs text-slate-400">No tasks assigned to this member.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-left text-slate-500">
                          <th className="py-2 pr-4 font-semibold">Task</th>
                          <th className="py-2 pr-4 font-semibold">Status</th>
                          <th className="py-2 pr-4 font-semibold">Priority</th>
                          <th className="py-2 pr-4 font-semibold">Proofs</th>
                          <th className="py-2 font-semibold">Completed Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {member.tasks.map((t) => (
                          <tr key={t._id}>
                            <td className="py-2 pr-4 font-medium text-slate-800">{t.title}</td>
                            <td className="py-2 pr-4 capitalize text-slate-700">{t.status}</td>
                            <td className="py-2 pr-4 capitalize text-slate-600">{t.priority}</td>
                            <td className="py-2 pr-4 text-slate-700">
                              {t.submissionsCount} submission(s)
                              {t.proofFiles?.length > 0 && (
                                <span className="text-slate-500">
                                  {' '}
                                  ({t.proofFiles.map((f) => f.name).join(', ')})
                                </span>
                              )}
                            </td>
                            <td className="py-2 text-slate-500">
                              {t.completedAt ? new Date(t.completedAt).toLocaleDateString() : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
