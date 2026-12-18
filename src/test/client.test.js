import { describe, it, expect, beforeEach, vi } from "vitest";
import { api } from "../api/client";

describe("api client", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn();
  });

  it("calls fetch with base URL", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ data: "ok" }),
    });
    const result = await api("/test");
    expect(result).toEqual({ data: "ok" });
    expect(global.fetch).toHaveBeenCalled();
  });

  it("adds Authorization header when token exists", async () => {
    localStorage.setItem("token", "abc123");
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({}),
    });
    await api("/test");
    const headers = global.fetch.mock.calls[0][1].headers;
    expect(headers.Authorization).toBe("Bearer abc123");
  });

  it("does not add Authorization header without token", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({}),
    });
    await api("/test");
    const headers = global.fetch.mock.calls[0][1].headers;
    expect(headers.Authorization).toBeUndefined();
  });

  it("throws error with detail message on non-ok response", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ detail: "Invalid email" }),
    });
    await expect(api("/test")).rejects.toThrow("Invalid email");
  });

  it("handles 204 No Content returning undefined", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 204,
      json: async () => null,
    });
    const result = await api("/test", { method: "DELETE" });
    expect(result).toBeUndefined();
  });

  it("handles non-JSON error response gracefully", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => { throw new Error("not json"); },
    });
    await expect(api("/test")).rejects.toThrow("Request failed (500)");
  });
});
