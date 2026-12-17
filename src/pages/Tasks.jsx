import { useEffect, useState, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getTasks, deleteTask, updateTask } from "../api/tasks";

export default function Tasks() {
  const location = useLocation();
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(location.state?.message || "");
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getTasks({ search, status, priority });
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, status, priority]);

  useEffect(() => {
  const timer = setTimeout(() => {
    loadTasks();
  }, 0);
  return () => clearTimeout(timer);
}, [loadTasks]);

  async function handleDelete(id) {
    if (!window.confirm("Delete this task?")) return;
    setMessage("");
    setError("");
    try {
      await deleteTask(id);
      setMessage("Task deleted successfully");
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggle(task) {
    setMessage("");
    setError("");
    const nextStatus = task.status === "done" ? "todo" : "done";
    try {
      await updateTask(task.id, { ...task, status: nextStatus });
      setMessage(
        nextStatus === "done"
          ? `Marked "${task.title}" as done`
          : `Reopened "${task.title}"`
      );
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  const priorityColor = {
    high: "bg-red-900/40 text-red-200 border-red-500",
    medium: "bg-yellow-900/40 text-yellow-300 border-yellow-500",
    low: "bg-green-900/40 text-green-200 border-green-500",
  };

  const statusColor = {
    todo: "bg-slate-700 text-slate-100",
    in_progress: "bg-purple-700 text-slate-100",
    done: "bg-green-800 text-slate-100",
  };

  const counts = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === "todo").length,
    in_progress: tasks.filter((t) => t.status === "in_progress").length,
    done: tasks.filter((t) => t.status === "done").length,
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">
          My Tasks
        </h1>
        <Link
          to="/tasks/new"
          className="bg-purple-700 hover:bg-purple-600 text-slate-100 px-4 py-2 rounded-lg font-semibold text-center"
        >
          + Create Task
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 text-center">
        <div className="bg-slate-800 border border-purple-700 rounded-lg p-3">
          <p className="text-slate-400 text-xs">Total</p>
          <p className="text-slate-100 font-bold text-lg">{counts.total}</p>
        </div>
        <div className="bg-slate-800 border border-slate-600 rounded-lg p-3">
          <p className="text-slate-400 text-xs">Todo</p>
          <p className="text-slate-100 font-bold text-lg">{counts.todo}</p>
        </div>
        <div className="bg-slate-800 border border-emerald-500 rounded-lg p-3">
          <p className="text-slate-400 text-xs">In Progress</p>
          <p className="text-slate-100 font-bold text-lg">
            {counts.in_progress}
          </p>
        </div>
        <div className="bg-slate-800 border border-purple-600 rounded-lg p-3">
          <p className="text-slate-400 text-xs">Done</p>
          <p className="text-slate-100 font-bold text-lg">{counts.done}</p>
        </div>
      </div>

        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 text-center">
          <div className="bg-slate-800 border border-purple-700 rounded-lg p-3">
            <p className="text-slate-400 text-xs">Total</p>
            <p className="text-slate-100 font-bold text-lg">{counts.total}</p>
          </div>
          <div className="bg-slate-800 border border-slate-600 rounded-lg p-3">
            <p className="text-slate-400 text-xs">Todo</p>
            <p className="text-slate-100 font-bold text-lg">{counts.todo}</p>
          </div>
          <div className="bg-slate-800 border border-emerald-500 rounded-lg p-3">
            <p className="text-slate-400 text-xs">In Progress</p>
            <p className="text-slate-100 font-bold text-lg">
              {counts.in_progress}
            </p>
          </div>
          <div className="bg-slate-800 border border-purple-600 rounded-lg p-3">
            <p className="text-slate-400 text-xs">Done</p>
            <p className="text-slate-100 font-bold text-lg">{counts.done}</p>
          </div>
        </div>

        {message && (
          <div
            role="status"
            className="mb-4 p-3 rounded-lg bg-green-900/40 border border-green-500 text-green-200 text-sm flex items-center justify-between gap-3"
          >
            <span>{message}</span>
            <button
              type="button"
              onClick={() => setMessage("")}
              className="text-green-200 hover:text-white text-xs font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-red-900/40 border border-red-500 text-red-200 text-sm flex items-center justify-between gap-3"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={loadTasks}
              className="px-3 py-1 rounded bg-purple-700 hover:bg-purple-600 text-slate-100 text-xs font-semibold"
            >
              Retry
            </button>
          </div>
        )}

        <div className="bg-slate-800 p-4 rounded-xl border border-purple-700 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Search title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-900 text-slate-100 border border-slate-600 focus:outline-none focus:border-emerald-400"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-900 text-slate-100 border border-slate-600 focus:outline-none focus:border-emerald-400"
          >
            <option value="">All Statuses</option>
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-900 text-slate-100 border border-slate-600 focus:outline-none focus:border-emerald-400"
          >
            Retry
          </button>
        </div>
      )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-10 gap-3">
            <div className="w-8 h-8 border-4 border-slate-600 border-t-emerald-400 rounded-full animate-spin" />
            <p className="text-slate-400 text-sm">Loading tasks...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="bg-slate-800 border border-slate-600 rounded-xl p-8 text-center">
            <p className="text-slate-400">No tasks yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="bg-slate-800 rounded-xl p-5 border border-purple-700 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-bold text-slate-100">
                      {task.title}
                    </h2>
                    <span
                      className={`text-xs px-2 py-1 rounded-full capitalize shrink-0 ${
                        statusColor[task.status] || statusColor.todo
                      }`}
                    >
                      {task.status.replace("_", " ")}
                    </span>
                  </div>

                  <p className="text-slate-400 text-sm mt-2 break-words">
                    {task.description || "No description"}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-3 text-xs">
                    <span
                      className={`px-2 py-1 rounded border capitalize ${
                        priorityColor[task.priority] || priorityColor.medium
                      }`}
                    >
                      {task.priority} priority
                    </span>
                    <span className="px-2 py-1 rounded bg-slate-900 text-slate-300 border border-slate-600">
                      Due: {task.due_date || "N/A"}
                    </span>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-slate-300 mt-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={task.status === "done"}
                      onChange={() => handleToggle(task)}
                      aria-label={`Mark ${task.title} as ${
                        task.status === "done" ? "todo" : "done"
                      }`}
                      className="accent-emerald-400"
                    />
                    Mark completed
                  </label>
                </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-10 gap-3">
          <div className="w-8 h-8 border-4 border-slate-600 border-t-emerald-400 rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-slate-800 border border-slate-600 rounded-xl p-8 text-center">
          <p className="text-slate-400">No tasks yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="bg-slate-800 rounded-xl p-5 border border-purple-700 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-bold text-slate-100">
                    {task.title}
                  </h2>
                  <span
                    className={`text-xs px-2 py-1 rounded-full capitalize shrink-0 ${
                      statusColor[task.status] || statusColor.todo
                    }`}
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(task.id)}
                    className="flex-1 py-2 rounded-lg border border-red-500 text-red-200 hover:bg-red-900/40 font-semibold"
                  >
                    {task.priority} priority
                  </span>
                  <span className="px-2 py-1 rounded bg-slate-900 text-slate-300 border border-slate-600">
                    Due: {task.due_date || "N/A"}
                  </span>
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-300 mt-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={task.status === "done"}
                    onChange={() => handleToggle(task)}
                    aria-label={`Mark ${task.title} as ${
                      task.status === "done" ? "todo" : "done"
                    }`}
                    className="accent-emerald-400"
                  />
                  Mark completed
                </label>
              </div>

              <div className="flex gap-2 mt-4">
                <Link
                  to={`/tasks/${task.id}/edit`}
                  className="flex-1 text-center py-2 rounded-lg bg-emerald-400 text-slate-900 font-semibold hover:bg-emerald-300"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(task.id)}
                  className="flex-1 py-2 rounded-lg border border-red-500 text-red-200 hover:bg-red-900/40 font-semibold"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}