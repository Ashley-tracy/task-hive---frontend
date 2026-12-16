import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("authUser") || "{}");

  function handleLogout() {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    navigate("/login");
  }

  return (
    <nav className="bg-slate-800 border-b border-purple-700 px-4 sm:px-8 py-4">
      <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <Link to="/tasks" className="text-xl font-bold text-emerald-400">
          TaskHive
        </Link>

        <div className="flex flex-wrap items-center gap-3 text-sm sm:text-base">
          <Link to="/tasks" className="text-slate-100 hover:text-emerald-400">
            Tasks
          </Link>
          <Link
            to="/tasks/new"
            className="bg-purple-700 hover:bg-purple-600 text-slate-100 px-3 py-1.5 rounded-lg font-semibold"
          >
            + New Task
          </Link>
          <span className="text-slate-400 hidden sm:inline">
            {user.name || "User"}
          </span>
          <button
            onClick={handleLogout}
            className="text-emerald-400 hover:underline font-medium"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}