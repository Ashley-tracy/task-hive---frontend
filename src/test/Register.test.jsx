import { describe, it, expect, beforeEach, vi } from "vitest";
import { screen, fireEvent, waitFor } from "@testing-library/react";
import { renderWithProviders } from "./utils";
import { Register } from "../pages/Register";

describe("Register page", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn();
  });

  it("renders all fields", () => {
    renderWithProviders(<Register />);
    expect(screen.getByText(/create an account/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/your name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/you@example.com/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/strong password/i)).toBeInTheDocument();
  });

  it("shows strength meter as user types password", () => {
    renderWithProviders(<Register />);
    const pwInput = screen.getByPlaceholderText(/strong password/i);
    fireEvent.change(pwInput, { target: { value: "abc" } });
    expect(screen.getByText(/strength/i)).toBeInTheDocument();
  });

  it("submits form and calls /auth/register", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true, status: 201,
      json: async () => ({ access_token: "tok", token_type: "bearer" }),
    });
    global.fetch.mockResolvedValueOnce({
      ok: true, status: 200,
      json: async () => ({ id: 1, name: "Alice", email: "a@b.com" }),
    });
    renderWithProviders(<Register />);
    fireEvent.change(screen.getByPlaceholderText(/your name/i), { target: { value: "Alice" } });
    fireEvent.change(screen.getByPlaceholderText(/you@example.com/i), { target: { value: "a@b.com" } });
    fireEvent.change(screen.getByPlaceholderText(/strong password/i), { target: { value: "Secret123!" } });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
  });

  it("shows error when registration fails", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false, status: 400,
      json: async () => ({ detail: "Email already exists" }),
    });
    renderWithProviders(<Register />);
    fireEvent.change(screen.getByPlaceholderText(/your name/i), { target: { value: "Alice" } });
    fireEvent.change(screen.getByPlaceholderText(/you@example.com/i), { target: { value: "a@b.com" } });
    fireEvent.change(screen.getByPlaceholderText(/strong password/i), { target: { value: "pw" } });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));
    await waitFor(() => expect(screen.getByText(/email already exists/i)).toBeInTheDocument());
  });
});
