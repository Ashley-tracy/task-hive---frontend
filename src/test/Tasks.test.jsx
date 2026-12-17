import { describe, it, expect, beforeEach, vi } from "vitest";
import { screen, fireEvent, waitFor } from "@testing-library/react";
import { renderWithProviders } from "./utils";
import { Tasks } from "../pages/Tasks";

function makeToken(payload) {
  return `h.${btoa(JSON.stringify(payload))}.s`;
}

describe("Tasks page", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn();
    window.confirm = vi.fn(() => true);
  });

  it("renders heading and New task button", async () => {
    localStorage.setItem("token", makeToken({ sub: "1" }));
    global.fetch.mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
    global.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => [] });
    renderWithProviders(<Tasks />);
    expect(screen.getByText("Tasks")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /new task/i })).toBeInTheDocument();
  });

  it("renders tasks and allows opening edit modal", async () => {
    localStorage.setItem("token", makeToken({ sub: "1" }));
    global.fetch.mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
    global.fetch.mockResolvedValueOnce({
      ok: true, status: 200,
      json: async () => [{ id: 1, title: "Buy milk", description: "Whole milk", status: "active", priority: "high" }],
    });
    renderWithProviders(<Tasks />);
    await waitFor(() => expect(screen.getByText("Buy milk")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /edit/i }));
    expect(screen.getByDisplayValue("Buy milk")).toBeInTheDocument();
  });

  it("opens New task modal with empty form", async () => {
    localStorage.setItem("token", makeToken({ sub: "1" }));
    global.fetch.mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
    global.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => [] });
    renderWithProviders(<Tasks />);
    await waitFor(() => expect(screen.getByText("Tasks")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /new task/i }));
    expect(screen.getByText(/new task/i, { selector: "h2" })).toBeInTheDocument();
  });

  it("creates task when form submitted", async () => {
    localStorage.setItem("token", makeToken({ sub: "1" }));
    global.fetch.mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ detail: "no" }) }); // users/me
    global.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => [] }); // list
    global.fetch.mockResolvedValueOnce({ ok: true, status: 201, json: async () => ({ id: 1, title: "New Task" }) }); // create
    global.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => [] }); // refresh list
    renderWithProviders(<Tasks />);
    await waitFor(() => expect(screen.getByText("Tasks")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /new task/i }));
    const titleInputs = screen.getAllByRole("textbox");
    fireEvent.change(titleInputs[titleInputs.length - 1], { target: { value: "New Task" } });
    fireEvent.click(screen.getByRole("button", { name: /create task/i }));
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(4));
  });

  it("deletes task when Delete clicked and confirmed", async () => {
    localStorage.setItem("token", makeToken({ sub: "1" }));
    global.fetch.mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
    global.fetch.mockResolvedValueOnce({
      ok: true, status: 200,
      json: async () => [{ id: 1, title: "Delete me", description: null, status: "active", priority: "low" }],
    });
    global.fetch.mockResolvedValueOnce({ ok: true, status: 204, json: async () => null });
    global.fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => [] });
    renderWithProviders(<Tasks />);
    await waitFor(() => expect(screen.getByText("Delete me")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /delete/i }));
    await waitFor(() => expect(window.confirm).toHaveBeenCalled());
  });
});
