import { NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/tasks", label: "Tasks" },
];

export function Sidebar() {
  const { logout, user } = useAuth();

  return (
    <aside className="w-56 bg-surface border-r border-border h-screen flex flex-col">
      <div className="p-5 border-b border-border">
        <h1 className="text-lg font-bold text-primary">TaskHive</h1>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {links.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `block px-3 py-2 rounded-lg text-sm font-medium transition ${
                isActive
                  ? "bg-primary text-white"
                  : "text-muted hover:bg-bg hover:text-text"
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-border">
        <p className="text-xs text-muted mb-2 truncate">{user?.email || "—"}</p>
        <button
          onClick={logout}
          className="w-full text-left px-3 py-2 rounded-lg text-sm text-muted hover:bg-bg hover:text-text"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
