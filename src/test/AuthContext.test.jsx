import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { AuthProvider, useAuth } from "../contexts/AuthContext";

function TestComponent() {
  const { user, loading } = useAuth();
  return (
    <div>
      <span data-testid="loading">{loading ? "loading" : "ready"}</span>
      <span data-testid="user">{user ? `user:${user.id}` : "no-user"}</span>
    </div>
  );
}

function makeToken(payload) {
  // build a fake JWT (not verified, just decoded)
  const encoded = btoa(JSON.stringify(payload));
  return `header.${encoded}.signature`;
}

describe("AuthContext", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn();
  });

  it("without token → loading false, user null", async () => {
    render(<AuthProvider><TestComponent /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("loading").textContent).toBe("ready"));
    expect(screen.getByTestId("user").textContent).toBe("no-user");
  });

  it("with token → falls back to decoded JWT when /users/me fails", async () => {
    localStorage.setItem("token", makeToken({ sub: "42" }));
    global.fetch.mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ detail: "Not found" }) });
    render(<AuthProvider><TestComponent /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("user").textContent).toBe("user:42"));
  });

  it("with token → uses /users/me when available", async () => {
    localStorage.setItem("token", makeToken({ sub: "7" }));
    global.fetch.mockResolvedValueOnce({
      ok: true, status: 200,
      json: async () => ({ id: 7, name: "Alice", email: "a@b.com" }),
    });
    render(<AuthProvider><TestComponent /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("user").textContent).toBe("user:7"));
  });

  it("with malformed token and failed /users/me → clears token", async () => {
    localStorage.setItem("token", "not-a-jwt");
    global.fetch.mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({ detail: "Not found" }) });
    render(<AuthProvider><TestComponent /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("user").textContent).toBe("no-user"));
    expect(localStorage.getItem("token")).toBeNull();
  });
});

describe("AuthContext login/logout", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn(() => Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) }));
  });

  it("login stores token and sets user via fallback", async () => {
    function TestLogin() {
      const { login, user } = useAuth();
      return (
        <div>
          <button onClick={() => login(`h.${btoa(JSON.stringify({ sub: "99" }))}.s`)}>Log in</button>
          <span data-testid="user">{user ? `user:${user.id}` : "no-user"}</span>
        </div>
      );
    }
    render(<AuthProvider><TestLogin /></AuthProvider>);
    fireEvent.click(screen.getByText("Log in"));
    await waitFor(() => expect(screen.getByTestId("user").textContent).toBe("user:99"));
  });

  it("logout clears token and user", async () => {
    localStorage.setItem("token", `h.${btoa(JSON.stringify({ sub: "1" }))}.s`);
    function TestLogout() {
      const { logout, user } = useAuth();
      return (
        <div>
          <button onClick={logout}>Log out</button>
          <span data-testid="user">{user ? `user:${user.id}` : "no-user"}</span>
        </div>
      );
    }
    render(<AuthProvider><TestLogout /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("user").textContent).toBe("user:1"));
    fireEvent.click(screen.getByText("Log out"));
    await waitFor(() => expect(screen.getByTestId("user").textContent).toBe("no-user"));
    expect(localStorage.getItem("token")).toBeNull();
  });
});
