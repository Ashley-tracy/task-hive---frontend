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
    global.fetch = vi.fn();
  });

  it("renders heading and stat cards", async () => {
    localStorage.setItem("token", makeToken({ sub: "1" }));
    global.fetch.mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ detail: "no" }) }); // /users/me fallback
    global.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ total: 5, active: 3, completed: 2 }) });
    global.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => [] });
    renderWithProviders(<Dashboard />);
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("5")).toBeInTheDocument());
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("shows recent tasks when present", async () => {
    localStorage.setItem("token", makeToken({ sub: "1" }));
    global.fetch.mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
    global.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ total: 1, active: 1, completed: 0 }) });
    global.fetch.mockResolvedValueOnce({
      ok: true, status: 200,
      json: async () => [{ id: 1, title: "Buy milk", status: "active", priority: "high" }],
    });
    renderWithProviders(<Dashboard />);
    await waitFor(() => expect(screen.getByText("Buy milk")).toBeInTheDocument());
  });

  it("shows empty message when no tasks", async () => {
    localStorage.setItem("token", makeToken({ sub: "1" }));
    global.fetch.mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
    global.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ total: 0, active: 0, completed: 0 }) });
    global.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => [] });
    renderWithProviders(<Dashboard />);
    await waitFor(() => expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument());
  });
});
