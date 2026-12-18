import { describe, it, expect, beforeEach, vi } from "vitest";
import { authApi } from "../api/auth";

describe("authApi", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn();
  });

  it("register posts to /auth/register", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({ access_token: "tok", token_type: "bearer" }),
    });
    const res = await authApi.register("Alice", "a@b.com", "pass123");
    expect(res.access_token).toBe("tok");
    const [url, opts] = global.fetch.mock.calls[0];
    expect(url).toContain("/auth/register");
    expect(opts.method).toBe("POST");
    expect(JSON.parse(opts.body)).toEqual({
      name: "Alice", email: "a@b.com", password: "pass123",
    });
  });

  it("login posts to /auth/login", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ access_token: "tok", token_type: "bearer" }),
    });
    const res = await authApi.login("a@b.com", "pass123");
    expect(res.access_token).toBe("tok");
    const [url] = global.fetch.mock.calls[0];
    expect(url).toContain("/auth/login");
  });

  it("google posts to /auth/google", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ access_token: "g-tok", token_type: "bearer" }),
    });
    const res = await authApi.google("credential-string");
    expect(res.access_token).toBe("g-tok");
    const [url, opts] = global.fetch.mock.calls[0];
    expect(url).toContain("/auth/google");
    expect(JSON.parse(opts.body)).toEqual({ credential: "credential-string" });
  });
});
