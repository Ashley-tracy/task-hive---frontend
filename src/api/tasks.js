import { api } from "./client";

export const tasksApi = {
  list: (params = {}) => {
    const q = new URLSearchParams();
    if (params.status) q.set("status", params.status);
    if (params.priority) q.set("priority", params.priority);
    if (params.search) q.set("search", params.search);
    const qs = q.toString();
    return api(`/tasks${qs ? `?${qs}` : ""}`);
  },

  stats: () => api("/tasks/stats"),

  create: (payload) =>
    api("/tasks", { method: "POST", body: JSON.stringify(payload) }),

  update: (id, payload) =>
    api(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(payload) }),

  remove: (id) =>
    api(`/tasks/${id}`, { method: "DELETE" }),
};
