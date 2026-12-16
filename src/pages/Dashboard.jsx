import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("authUser") || "{}");

  function handleLogout() {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-slate-900 p-4 sm:p-8">
      <div className="max-w-3xl mx-auto bg-slate-800 rounded-xl p-6 sm:p-8 border border-purple-700">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">
          Dashboard
        </h1>
        <p className="text-slate-400 mt-2">
          Welcome, <span className="text-emerald-400">{user.name || "User"}</span>!
        </p>

        <button
          onClick={handleLogout}
          className="mt-6 px-5 py-2 rounded-lg bg-purple-700 hover:bg-purple-600 text-slate-100 font-semibold transition"
        >
          Logout
        </button>
      </div>
    </div>
  );
}