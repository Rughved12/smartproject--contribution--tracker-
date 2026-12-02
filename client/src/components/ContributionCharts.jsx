import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  AreaChart,
  Area,
} from 'recharts';

export default function ContributionCharts({ analytics }) {
  const { members = [], statusDistribution = [], timeline = [] } = analytics || {};

  const chartMembers = members.map((m) => ({
    ...m,
    shortName: m.name.split('(')[0].trim().split(' ').slice(0, 2).join(' '),
  }));

  const nonZeroStatuses = statusDistribution.filter((s) => s.value > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Assigned vs Completed Grouped Bar Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">
            Assigned vs. Completed Tasks per Member
          </h3>
          <p className="text-xs text-slate-500">
            Compares workload allocated to each student against completed deliverables
          </p>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartMembers} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="shortName" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="assignedTasks" name="Assigned Tasks" fill="#94a3b8" radius={[6, 6, 0, 0]} />
              <Bar dataKey="completedTasks" name="Completed Tasks" fill="#4f46e5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stacked Status Breakdown per Member */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">
            Task Pipeline by Team Member
          </h3>
          <p className="text-xs text-slate-500">
            Distribution of Completed, Ongoing, and Pending tasks per student
          </p>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartMembers} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="shortName" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="completedTasks" stackId="a" name="Completed" fill="#10b981" />
              <Bar dataKey="ongoingTasks" stackId="a" name="Ongoing" fill="#3b82f6" />
              <Bar dataKey="pendingTasks" stackId="a" name="Pending" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Overall Project Task Status Donut */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">Overall Project Status Share</h3>
          <p className="text-xs text-slate-500">
            Ratio of completed vs. in-progress vs. pending tasks across the team
          </p>
        </div>
        <div className="h-64 flex items-center justify-center">
          {nonZeroStatuses.length === 0 ? (
            <p className="text-sm text-slate-400">No tasks created yet</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={nonZeroStatuses}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={4}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {nonZeroStatuses.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Completion Timeline */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">Completion Activity Over Time</h3>
          <p className="text-xs text-slate-500">
            Daily count of tasks marked completed across the project timeline
          </p>
        </div>
        <div className="h-64 flex items-center justify-center">
          {timeline.length === 0 ? (
            <p className="text-sm text-slate-400">No completed tasks recorded yet</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Tasks Completed"
                  stroke="#4f46e5"
                  fill="#c7d2fe"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
