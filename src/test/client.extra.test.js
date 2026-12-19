import { describe, it, expect, beforeEach, vi } from "vitest";
import { api, AUTH_EXPIRED_EVENT } from "../api/client";

describe("api client: error handling", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn();
  });

  it("explains network failures instead of showing 'Failed to fetch'", async () => {
    global.fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(api("/tasks")).rejects.toThrow(/cannot reach the server/i);
  });

  it("joins FastAPI validation errors (422) into a readable message", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 422,
      json: async () => ({
        detail: [{ loc: ["body", "password"], msg: "String should have at least 6 characters" }],
      }),
    });
    await expect(api("/auth/register", { method: "POST" })).rejects.toThrow(
      "String should have at least 6 characters"
    );
  });

  it("attaches the HTTP status to errors", async () => {
    global.fetch.mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ detail: "Task not found" }) });
    await expect(api("/tasks/1")).rejects.toMatchObject({ status: 404, message: "Task not found" });
  });

  it("clears the token and notifies the app when the server answers 401", async () => {
    localStorage.setItem("token", "stale");
    const listener = vi.fn();
    window.addEventListener(AUTH_EXPIRED_EVENT, listener);
    global.fetch.mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({ detail: "Invalid or expired token" }) });
    await expect(api("/tasks")).rejects.toThrow("Invalid or expired token");
    expect(localStorage.getItem("token")).toBeNull();
    expect(listener).toHaveBeenCalledTimes(1);
    window.removeEventListener(AUTH_EXPIRED_EVENT, listener);
  });

  it("does not fire the logout event for a failed login (no token yet)", async () => {
    const listener = vi.fn();
    window.addEventListener(AUTH_EXPIRED_EVENT, listener);
    global.fetch.mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({ detail: "Invalid email or password" }) });
    await expect(api("/auth/login", { method: "POST" })).rejects.toThrow("Invalid email or password");
    expect(listener).not.toHaveBeenCalled();
    window.removeEventListener(AUTH_EXPIRED_EVENT, listener);
  });
});
