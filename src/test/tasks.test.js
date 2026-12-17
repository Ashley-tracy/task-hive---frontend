import { describe, it, expect, beforeEach, vi } from "vitest";
import { tasksApi } from "../api/tasks";

describe("tasksApi", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn();
  });

  it("list calls GET /tasks", async () => {
    global.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => [] });
    const res = await tasksApi.list();
    expect(res).toEqual([]);
    expect(global.fetch.mock.calls[0][0]).toMatch(/\/tasks$/);
  });

  it("list with filters builds query string", async () => {
    global.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => [] });
    await tasksApi.list({ status: "active", priority: "high", search: "milk" });
    const url = global.fetch.mock.calls[0][0];
    expect(url).toContain("status=active");
    expect(url).toContain("priority=high");
    expect(url).toContain("search=milk");
  });

  it("stats calls GET /tasks/stats", async () => {
    global.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ total: 1, active: 0, completed: 1 }) });
    const res = await tasksApi.stats();
    expect(res).toEqual({ total: 1, active: 0, completed: 1 });
    expect(global.fetch.mock.calls[0][0]).toContain("/tasks/stats");
  });

  it("create posts task", async () => {
    global.fetch.mockResolvedValueOnce({ ok: true, status: 201, json: async () => ({ id: 1 }) });
    await tasksApi.create({ title: "Task 1" });
    const [url, opts] = global.fetch.mock.calls[0];
    expect(url).toMatch(/\/tasks$/);
    expect(opts.method).toBe("POST");
  });

  it("update puts task", async () => {
    global.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ id: 1 }) });
    await tasksApi.update(1, { title: "Updated", status: "completed", priority: "high" });
    const [url, opts] = global.fetch.mock.calls[0];
    expect(url).toContain("/tasks/1");
    expect(opts.method).toBe("PUT");
  });

  it("remove deletes task", async () => {
    global.fetch.mockResolvedValueOnce({ ok: true, status: 204, json: async () => null });
    await tasksApi.remove(1);
    const [url, opts] = global.fetch.mock.calls[0];
    expect(url).toContain("/tasks/1");
    expect(opts.method).toBe("DELETE");
  });
});
