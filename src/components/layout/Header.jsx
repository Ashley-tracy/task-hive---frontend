import { useAuth } from "../../contexts/AuthContext";

export function Header() {
  const { user } = useAuth();
  return (
    <header className="h-16 border-b border-border bg-surface px-6 flex items-center justify-between">
      <div>
        <p className="text-sm text-muted">Welcome back</p>
        <h2 className="text-lg font-semibold text-text">
          {user?.name || "User"}
        </h2>
      </div>
    </header>
  );
}
