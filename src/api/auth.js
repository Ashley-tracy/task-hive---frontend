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

  if (!res.ok) {
    throw new Error(data.detail || data.message || "Request failed");
  }

  return data;
}

export async function register(data) {
  if (!API_URL) return mockRegister(data);
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function login(data) {
  if (!API_URL) return mockLogin(data);
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function socialLogin(provider = "google") {
  if (!API_URL) return mockSocialLogin(provider);
  return request("/auth/social", {
    method: "POST",
    body: JSON.stringify({ provider }),
  });
}