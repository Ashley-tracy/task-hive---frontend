import { mockRegister, mockLogin, mockSocialLogin } from "./mockAuth";

const API_URL = import.meta.env.VITE_API_URL;

async function request(path, options = {}) {
  const token = localStorage.getItem("authToken");

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 401) {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    window.location.href = "/login";
    throw new Error("Session expired. Please log in again.");
  }

  if (!res.ok) {
    throw new Error(data.detail || data.message || "Request failed");
  }

  return data;
}

function normalizeAuthResponse(data, fallback = {}) {
  const token = data.token || data.access_token;
  const user = data.user || {
    name:
      data.name ||
      fallback.name ||
      fallback.email?.split("@")[0] ||
      "User",
    email: data.email || fallback.email || "",
  };

  return { ...data, token, user };
}

export async function register(data) {
  if (!API_URL) return mockRegister(data);

  const res = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });

  return normalizeAuthResponse(res, data);
}

export async function login(data) {
  if (!API_URL) return mockLogin(data);

  const res = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });

  return normalizeAuthResponse(res, data);
}

export async function socialLogin(provider = "google") {
  if (!API_URL) return mockSocialLogin(provider);

  const res = await request("/auth/social", {
    method: "POST",
    body: JSON.stringify({ provider }),
  });

  return normalizeAuthResponse(res, {
    name: `${provider} User`,
    email: `user@${provider}.mock`,
  });
}