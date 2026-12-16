import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { mockLogin, mockSocialLogin } from "../api/mockAuth";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await mockLogin({ email, password });
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("authUser", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSocialLogin() {
    setError("");
    setLoading(true);
    try {
      const data = await mockSocialLogin("google");
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("authUser", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div className="w-full max-w-md bg-slate-800 rounded-xl shadow-2xl p-6 sm:p-8 border border-purple-700">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 text-center">
          Welcome Back
        </h1>
        <p className="text-slate-400 text-center mt-2 mb-6 text-sm sm:text-base">
          Sign in to continue
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-900/40 border border-red-500 text-red-200 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-slate-100 text-sm mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-lg bg-slate-900 text-slate-100 border border-slate-600 focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-slate-100 text-sm mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-lg bg-slate-900 text-slate-100 border border-slate-600 focus:outline-none focus:border-emerald-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-purple-700 hover:bg-purple-600 text-slate-100 font-semibold transition disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-600" />
          <span className="text-slate-400 text-xs">OR</span>
          <div className="h-px flex-1 bg-slate-600" />
        </div>

        <button
          type="button"
          onClick={handleSocialLogin}
          disabled={loading}
          className="w-full py-3 rounded-lg border border-emerald-400 text-emerald-400 hover:bg-emerald-400 hover:text-slate-900 font-semibold transition disabled:opacity-60"
        >
          Continue with Google (Mock)
        </button>

        <p className="text-center text-slate-400 mt-6 text-sm">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="text-emerald-400 hover:underline font-medium">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}