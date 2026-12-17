import {
  mockGetTasks,
  mockGetTaskById,
  mockCreateTask,
  mockUpdateTask,
  mockDeleteTask,
} from "./mockTasks";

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

export async function getTasks(filters = {}) {
  if (!API_URL) return mockGetTasks(filters);

  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.status) params.set("status", filters.status);
  if (filters.priority) params.set("priority", filters.priority);

  const query = params.toString();
  const res = await request(`/tasks${query ? `?${query}` : ""}`);

  return Array.isArray(res) ? res : res.tasks || res.items || [];
}

export async function getTaskById(id) {
  if (!API_URL) return mockGetTaskById(id);
  return request(`/tasks/${id}`);
}

export async function createTask(data) {
  if (!API_URL) return mockCreateTask(data);

  return request("/tasks", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateTask(id, data) {
  if (!API_URL) return mockUpdateTask(id, data);

  const payload = {
    title: data.title,
    description: data.description,
    due_date: data.due_date,
    priority: data.priority,
    status: data.status,
  };

  return request(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteTask(id) {
  if (!API_URL) return mockDeleteTask(id);

  return request(`/tasks/${id}`, {
    method: "DELETE",
  });
}