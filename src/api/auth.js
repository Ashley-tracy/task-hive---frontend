import { api } from "./client";

export const authApi = {
  register: (name, email, password) =>
    api("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email, password) =>
    api("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  google: (credential) =>
    api("/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    }),
};
