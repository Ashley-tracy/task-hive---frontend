import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { tasksApi } from "../api/tasks";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";

export function Dashboard() {
  const [stats, setStats] = useState({ total: 0, active: 0, completed: 0 });
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([tasksApi.stats(), tasksApi.list()])
      .then(([s, list]) => {
        setStats(s);
        setTasks(list.slice(0, 5));
      })
      .catch((err) => setError(err.message || "Failed to load your dashboard"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Dashboard</h1>
        <p className="text-sm text-muted">Your task overview</p>
      </div>

      {error && (
        <p
          role="alert"
          className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
        >
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <p className="text-sm text-muted">Total tasks</p>
          <p className="text-3xl font-bold text-text mt-1">{stats.total}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Active</p>
          <p className="text-3xl font-bold text-primary mt-1">{stats.active}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Completed</p>
          <p className="text-3xl font-bold text-green-600 mt-1">{stats.completed}</p>
        </Card>
      </div>

      <Card>
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-text">Recent tasks</h2>
          <Link to="/tasks" className="text-sm text-primary hover:underline">
            View all →
          </Link>
        </div>
        {loading ? (
          <p className="text-sm text-muted">Loading...</p>
        ) : tasks.length === 0 && !error ? (
          <p className="text-sm text-muted">No tasks yet. Create your first task.</p>
        ) : (
          <ul className="space-y-2">
            {tasks.map((t) => (
              <li key={t.id} className="flex items-center justify-between border-b border-border pb-2 last:border-0">
                <span className="text-sm text-text">{t.title}</span>
                <div className="flex gap-2">
                  <Badge variant={t.status}>{t.status}</Badge>
                  <Badge variant={t.priority}>{t.priority}</Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
