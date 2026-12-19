import { createContext, useContext, useEffect, useState } from "react";
import { api, AUTH_EXPIRED_EVENT } from "../api/client";

const AuthContext = createContext(null);

// JWTs are base64url encoded ("-" and "_" instead of "+" and "/", no padding),
// which atob() cannot read directly.
function decodeToken(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")));
    if (payload.exp && payload.exp * 1000 < Date.now()) return null; // expired
    return { id: parseInt(payload.sub), name: "User", email: "" };
  } catch {
    return null;
  }
}

// Ask the server who the token belongs to. If the server rejects the token (401) the
// session is over; if /users/me is merely unavailable, fall back to the token's contents.
async function loadUser(token) {
  try {
    return await api("/users/me");
  } catch (err) {
    if (err.status === 401) return null;
    return decodeToken(token);
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    loadUser(token)
      .then((u) => {
        if (cancelled) return;
        if (u) setUser(u);
        else localStorage.removeItem("token");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Any API call that gets a 401 with a token ends the session.
  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, []);

  // Resolves once the user is loaded, so callers can navigate afterwards without
  // being bounced back to /login by the route guard.
  const login = async (token) => {
    localStorage.setItem("token", token);
    const u = await loadUser(token);
    if (!u) {
      localStorage.removeItem("token");
      throw new Error("Could not sign you in. Please try again.");
    }
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
