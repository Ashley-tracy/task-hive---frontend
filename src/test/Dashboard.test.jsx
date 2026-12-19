import { describe, it, expect, beforeEach, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders } from "./utils";
import { Dashboard } from "../pages/Dashboard";

function makeToken(payload) {
  return `h.${btoa(JSON.stringify(payload))}.s`;
}

describe("Dashboard", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders heading and stat cards", async () => {
    localStorage.setItem("token", makeToken({ sub: "1" }));
    global.fetch = vi.fn((url) => {
      if (url.endsWith("/tasks/stats")) {
        return Promise.resolve({ ok: true, status: 200, json: async () => ({ total: 5, active: 3, completed: 2 }) });
      }
      if (url.endsWith("/tasks")) {
        return Promise.resolve({ ok: true, status: 200, json: async () => [] });
      }
      // /users/me → 404 to trigger JWT fallback
      return Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
    });

    renderWithProviders(<Dashboard />);
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("5")).toBeInTheDocument());
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("shows recent tasks when present", async () => {
    localStorage.setItem("token", makeToken({ sub: "1" }));
    global.fetch = vi.fn((url) => {
      if (url.endsWith("/tasks/stats")) {
        return Promise.resolve({ ok: true, status: 200, json: async () => ({ total: 1, active: 1, completed: 0 }) });
      }
      if (url.endsWith("/tasks")) {
        return Promise.resolve({
          ok: true, status: 200,
          json: async () => [{ id: 1, title: "Buy milk", status: "active", priority: "high" }],
        });
      }
      return Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
    });

    renderWithProviders(<Dashboard />);
    await waitFor(() => expect(screen.getByText("Buy milk")).toBeInTheDocument());
  });

  it("shows empty message when no tasks", async () => {
    localStorage.setItem("token", makeToken({ sub: "1" }));
    global.fetch = vi.fn((url) => {
      if (url.endsWith("/tasks/stats")) {
        return Promise.resolve({ ok: true, status: 200, json: async () => ({ total: 0, active: 0, completed: 0 }) });
      }
      if (url.endsWith("/tasks")) {
        return Promise.resolve({ ok: true, status: 200, json: async () => [] });
      }
      return Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
    });

    renderWithProviders(<Dashboard />);
    await waitFor(() => expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument());
  });
});

describe("Dashboard: backend errors", () => {
  it("shows an error when the stats cannot be loaded", async () => {
    localStorage.setItem("token", makeToken({ sub: "1" }));
    global.fetch = vi.fn((url) => {
      if (url.endsWith("/users/me")) return Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
      return Promise.reject(new TypeError("Failed to fetch"));
    });
    renderWithProviders(<Dashboard />);
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/cannot reach the server/i));
    expect(screen.queryByText(/no tasks yet/i)).not.toBeInTheDocument();
  });
});
