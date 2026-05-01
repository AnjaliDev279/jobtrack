import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Briefcase,
  TrendingUp,
  CheckCircle,
  XCircle,
  Plus,
} from "lucide-react";
import { applicationsApi } from "../api/applicationsApi";
import type { Application, ApplicationStats } from "../types";
import StatusBadge from "../components/applications/StatusBadge";
import StatsCard from "../components/applications/StatsCard";
import { useAuth } from "../context/AuthContext";

const STATUS_COLORS: Record<string, string> = {
  APPLIED: "#3b82f6",
  PHONE_SCREEN: "#eab308",
  TECHNICAL: "#a855f7",
  ON_SITE: "#6366f1",
  OFFER: "#22c55e",
  REJECTED: "#ef4444",
  WITHDRAWN: "#9ca3af",
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<ApplicationStats | null>(null);
  const [recent, setRecent] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      applicationsApi.getStats(),
      applicationsApi.getAll({ size: 5, sort: "createdAt,desc" }),
    ])
      .then(([s, page]) => {
        setStats(s);
        setRecent(page.content);
      })
      .catch(() => toast.error("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const activeCount = stats
    ? Object.entries(stats.byStatus)
        .filter(([s]) => !["REJECTED", "WITHDRAWN", "OFFER"].includes(s))
        .reduce((acc, [, v]) => acc + v, 0)
    : 0;

  const chartData = stats
    ? Object.entries(stats.byStatus)
        .filter(([, v]) => v > 0)
        .map(([status, count]) => ({
          name: status.replace("_", " "),
          count,
          status,
        }))
    : [];

  return (
    <div>
      {/* Greeting */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name.split(" ")[0]}
        </h1>
        <p className="text-gray-500 mt-1">
          Here's your job search at a glance.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          icon={<Briefcase className="w-5 h-5" />}
          label="Total Applied"
          value={stats?.total ?? 0}
          color="bg-blue-50 text-blue-600"
        />
        <StatsCard
          icon={<TrendingUp className="w-5 h-5" />}
          label="Active"
          value={activeCount}
          color="bg-purple-50 text-purple-600"
        />
        <StatsCard
          icon={<CheckCircle className="w-5 h-5" />}
          label="Offers"
          value={stats?.byStatus.OFFER ?? 0}
          color="bg-green-50 text-green-600"
        />
        <StatsCard
          icon={<XCircle className="w-5 h-5" />}
          label="Rejected"
          value={stats?.byStatus.REJECTED ?? 0}
          color="bg-red-50 text-red-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-4">
            Applications by Status
          </h2>
          {chartData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-gray-400">
              <Briefcase className="w-8 h-8 mb-2" />
              <p className="text-sm">No data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} margin={{ left: -20 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) => [value, "Applications"]}
                  contentStyle={{ borderRadius: "8px", fontSize: "13px" }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_COLORS[entry.status] ?? "#9ca3af"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent Applications */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent Applications</h2>
            <Link
              to="/applications"
              className="text-sm text-blue-600 hover:underline"
            >
              View all
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-gray-400">
              <p className="text-sm mb-3">No applications yet</p>
              <Link
                to="/applications/new"
                className="flex items-center gap-1.5 text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add your first
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recent.map((app) => (
                <li key={app.id}>
                  <Link
                    to={`/applications/${app.id}`}
                    className="flex items-center justify-between py-3 hover:bg-gray-50/50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {app.company}
                      </p>
                      <p className="text-xs text-gray-500">{app.role}</p>
                    </div>
                    <StatusBadge status={app.status} size="sm" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Quick CTA */}
      {(stats?.total ?? 0) > 0 && (
        <div className="mt-6 bg-blue-50 border border-blue-100 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-blue-900">
              Keep the momentum going!
            </p>
            <p className="text-sm text-blue-700 mt-0.5">
              Add applications regularly for best results.
            </p>
          </div>
          <Link
            to="/applications/new"
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Application
          </Link>
        </div>
      )}
    </div>
  );
}
