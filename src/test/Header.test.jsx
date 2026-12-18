import { describe, it, expect, beforeEach, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "./utils";
import { Header } from "../components/layout/Header";

describe("Header", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn(() => Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) }));
  });

  it("renders welcome heading", () => {
    renderWithProviders(<Header />);
    expect(screen.getByText(/welcome back/i)).toBeInTheDocument();
  });
});
