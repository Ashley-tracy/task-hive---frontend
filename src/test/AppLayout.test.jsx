import { describe, it, expect, beforeEach, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "./utils";
import { AppLayout } from "../components/layout/AppLayout";

describe("AppLayout", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn(() => Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) }));
  });

  it("renders Sidebar, Header, and main content area", () => {
    renderWithProviders(<AppLayout />);
    // Sidebar contains "TaskHive" logo and nav links
    expect(screen.getByText("TaskHive")).toBeInTheDocument();
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Tasks")).toBeInTheDocument();
    // Header contains "Welcome back"
    expect(screen.getByText(/welcome back/i)).toBeInTheDocument();
  });
});
