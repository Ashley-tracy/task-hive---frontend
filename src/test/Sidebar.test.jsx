import { describe, it, expect, beforeEach, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "./utils";
import { Sidebar } from "../components/layout/Sidebar";

describe("Sidebar", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn(() => Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) }));
  });

  it("renders TaskHive logo and nav links", () => {
    renderWithProviders(<Sidebar />);
    expect(screen.getByText("TaskHive")).toBeInTheDocument();
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Tasks")).toBeInTheDocument();
  });

  it("renders sign out button", () => {
    renderWithProviders(<Sidebar />);
    expect(screen.getByRole("button", { name: /sign out/i })).toBeInTheDocument();
  });
});
