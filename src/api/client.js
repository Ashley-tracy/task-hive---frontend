// In production VITE_API_URL must be set (Vercel → Settings → Environment Variables).
// Trailing slashes are removed so "https://api.example.com/" does not produce "//auth/login".
const RAW_BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:8000" : "");
const BASE = RAW_BASE.replace(/\/+$/, "");

export const AUTH_EXPIRED_EVENT = "auth:expired";

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// FastAPI returns `detail` as a string for most errors and as a list of
// { msg, loc, ... } objects for validation errors (422).
function readDetail(body, fallback) {
  const detail = body?.detail;
  if (typeof detail === "string" && detail) return detail;
  if (Array.isArray(detail) && detail.length) {
    return detail.map((d) => d?.msg).filter(Boolean).join(", ") || fallback;
  }
  return fallback;
}

export async function api(path, options = {}) {
  if (!BASE) {
    throw new ApiError("The API address is not configured. Set VITE_API_URL and redeploy.");
  }

  const token = localStorage.getItem("token");
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    // Network failure, CORS rejection, or a sleeping/stopped backend.
    throw new ApiError("Cannot reach the server. It may be starting up, so please try again in a moment.");
  }

  if (!res.ok) {
    let body = null;
    try {
      body = await res.json();
    } catch {
      // response was not JSON
    }
    // A rejected token means the session is over: clear it and tell the app.
    if (res.status === 401 && token) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    throw new ApiError(readDetail(body, `Request failed (${res.status})`), res.status);
  }

  if (res.status === 204) return undefined;
  return res.json();
}
