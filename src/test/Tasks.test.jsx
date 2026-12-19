import { describe, it, expect, beforeEach, vi } from "vitest";
import { screen, fireEvent, waitFor, within } from "@testing-library/react";
import { renderWithProviders } from "./utils";
import { Tasks } from "../pages/Tasks";

function makeToken(payload) {
  return `h.${btoa(JSON.stringify(payload))}.s`;
}

function mockFetch(routes) {
  global.fetch = vi.fn((url, opts) => {
    const method = opts?.method || "GET";
    for (const [pattern, response] of routes) {
      if (pattern.method && pattern.method !== method) continue;
      if (pattern.url && url.includes(pattern.url)) {
        return Promise.resolve(response);
      }
    }
    return Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
  });
}

describe("Tasks page", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("token", makeToken({ sub: "1" }));
    window.confirm = vi.fn(() => true);
  });

  it("renders heading and New task button", async () => {
    mockFetch([
      [{ url: "/tasks" }, { ok: true, status: 200, json: async () => [] }],
    ]);
    renderWithProviders(<Tasks />);
    expect(screen.getByText("Tasks")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /new task/i })).toBeInTheDocument();
  });

  it("renders tasks and allows opening edit modal", async () => {
    mockFetch([
      [{ url: "/tasks" }, {
        ok: true, status: 200,
        json: async () => [{ id: 1, title: "Buy milk", description: "Whole milk", status: "active", priority: "high" }],
      }],
    ]);
    renderWithProviders(<Tasks />);
    await waitFor(() => expect(screen.getByText("Buy milk")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /edit/i }));
    expect(screen.getByDisplayValue("Buy milk")).toBeInTheDocument();
  });

  it("opens New task modal with empty form", async () => {
    mockFetch([
      [{ url: "/tasks" }, { ok: true, status: 200, json: async () => [] }],
    ]);
    renderWithProviders(<Tasks />);
    await waitFor(() => expect(screen.getByText("Tasks")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /new task/i }));
    expect(screen.getByText(/new task/i, { selector: "h2" })).toBeInTheDocument();
  });

  it("creates task when form submitted", async () => {
    mockFetch([
      [{ url: "/tasks", method: "POST" }, { ok: true, status: 201, json: async () => ({ id: 1, title: "New Task" }) }],
      [{ url: "/tasks" }, { ok: true, status: 200, json: async () => [] }],
    ]);
    renderWithProviders(<Tasks />);
    await waitFor(() => expect(screen.getByText("Tasks")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /new task/i }));

    // Scope to the modal — find the first input inside it
    const modal = document.querySelector(".fixed.inset-0");
    const modalTextboxes = within(modal).getAllByRole("textbox");
    fireEvent.change(modalTextboxes[0], { target: { value: "New Task" } });

    fireEvent.click(screen.getByRole("button", { name: /create task/i }));

    await waitFor(() => {
      const postCalls = global.fetch.mock.calls.filter(([, opts]) => opts?.method === "POST");
      expect(postCalls.length).toBeGreaterThan(0);
    });
  });

  it("deletes task when Delete clicked and confirmed", async () => {
    mockFetch([
      [{ url: "/tasks", method: "DELETE" }, { ok: true, status: 204, json: async () => null }],
      [{ url: "/tasks" }, {
        ok: true, status: 200,
        json: async () => [{ id: 1, title: "Delete me", description: null, status: "active", priority: "low" }],
      }],
    ]);
    renderWithProviders(<Tasks />);
    await waitFor(() => expect(screen.getByText("Delete me")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /delete/i }));
    await waitFor(() => expect(window.confirm).toHaveBeenCalled());
  });

  it("updates task when edit form submitted", async () => {
    mockFetch([
      [{ url: "/tasks/1", method: "PUT" }, { ok: true, status: 200, json: async () => ({ id: 1, title: "Updated" }) }],
      [{ url: "/tasks" }, {
        ok: true, status: 200,
        json: async () => [{ id: 1, title: "Buy milk", description: "Whole milk", status: "active", priority: "high" }],
      }],
    ]);
    renderWithProviders(<Tasks />);
    await waitFor(() => expect(screen.getByText("Buy milk")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /edit/i }));

    // Change title inside modal
    const modal = document.querySelector(".fixed.inset-0");
    const modalTextboxes = within(modal).getAllByRole("textbox");
    fireEvent.change(modalTextboxes[0], { target: { value: "Updated" } });

    fireEvent.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() => {
      const putCalls = global.fetch.mock.calls.filter(([, opts]) => opts?.method === "PUT");
      expect(putCalls.length).toBeGreaterThan(0);
    });
  });

  it("filters tasks by status when select changed", async () => {
    mockFetch([
      [{ url: "/tasks" }, { ok: true, status: 200, json: async () => [] }],
    ]);
    renderWithProviders(<Tasks />);
    await waitFor(() => expect(screen.getByText("Tasks")).toBeInTheDocument());
    const selects = screen.getAllByRole("combobox");
    fireEvent.change(selects[0], { target: { value: "completed" } });
    await waitFor(() => {
      const filteredCalls = global.fetch.mock.calls.filter(([url]) => url.includes("status=completed"));
      expect(filteredCalls.length).toBeGreaterThan(0);
    });
  });

  it("changes task priority and status in edit modal", async () => {
    mockFetch([
      [{ url: "/tasks/1", method: "PUT" }, { ok: true, status: 200, json: async () => ({ id: 1 }) }],
      [{ url: "/tasks" }, {
        ok: true, status: 200,
        json: async () => [{ id: 1, title: "Task", description: null, status: "active", priority: "low" }],
      }],
    ]);
    renderWithProviders(<Tasks />);
    await waitFor(() => expect(screen.getByText("Task")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /edit/i }));

    const modal = document.querySelector(".fixed.inset-0");
    const selects = within(modal).getAllByRole("combobox");
    fireEvent.change(selects[0], { target: { value: "completed" } });
    fireEvent.change(selects[1], { target: { value: "high" } });

    fireEvent.click(screen.getByRole("button", { name: /save changes/i }));
    await waitFor(() => {
      const putCalls = global.fetch.mock.calls.filter(([, opts]) => opts?.method === "PUT");
      expect(putCalls.length).toBeGreaterThan(0);
    });
  });

  it("shows error message when create fails", async () => {
    mockFetch([
      [{ url: "/tasks", method: "POST" }, { ok: false, status: 400, json: async () => ({ detail: "Title required" }) }],
      [{ url: "/tasks" }, { ok: true, status: 200, json: async () => [] }],
    ]);
    renderWithProviders(<Tasks />);
    await waitFor(() => expect(screen.getByText("Tasks")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /new task/i }));
    const modal = document.querySelector(".fixed.inset-0");
    const inputs = within(modal).getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "x" } });
    fireEvent.click(screen.getByRole("button", { name: /create task/i }));
    await waitFor(() => expect(screen.getByText(/title required/i)).toBeInTheDocument());
  });

  it("shows empty message when no tasks exist", async () => {
    mockFetch([
      [{ url: "/tasks" }, { ok: true, status: 200, json: async () => [] }],
    ]);
    renderWithProviders(<Tasks />);
    await waitFor(() => expect(screen.getByText(/no tasks found/i)).toBeInTheDocument());
  });
});

describe("Tasks: backend errors", () => {
  it("shows the error and a retry button instead of 'No tasks found' when loading fails", async () => {
    localStorage.setItem("token", `h.${btoa(JSON.stringify({ sub: "1" }))}.s`);
    global.fetch = vi.fn((url) => {
      if (url.endsWith("/users/me")) return Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
      return Promise.reject(new TypeError("Failed to fetch"));
    });
    renderWithProviders(<Tasks />);
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/cannot reach the server/i));
    expect(screen.queryByText(/no tasks found/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument();
  });
});
