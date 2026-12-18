import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "../App";

function makeToken(payload) {
  return `h.${btoa(JSON.stringify(payload))}.s`;
}

function renderApp() {
  return render(
    <GoogleOAuthProvider clientId="test">
      <App />
    </GoogleOAuthProvider>
  );
}

describe("App routing", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn(() => Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) }));
  });

  it("renders login page when not authenticated", async () => {
    window.history.pushState({}, "", "/login");
    renderApp();
    await waitFor(() => expect(screen.getByText(/welcome back/i)).toBeInTheDocument());
  });

  it("renders register page at /register", async () => {
    window.history.pushState({}, "", "/register");
    renderApp();
    await waitFor(() => expect(screen.getByText(/create an account/i)).toBeInTheDocument());
  });

  it("redirects to login from /dashboard when unauthenticated", async () => {
    window.history.pushState({}, "", "/dashboard");
    renderApp();
    await waitFor(() => expect(screen.getByText(/welcome back/i)).toBeInTheDocument());
  });

  it("redirects to login from /tasks when unauthenticated", async () => {
    window.history.pushState({}, "", "/tasks");
    renderApp();
    await waitFor(() => expect(screen.getByText(/welcome back/i)).toBeInTheDocument());
  });

  it("redirects unknown route to login when unauthenticated", async () => {
    window.history.pushState({}, "", "/some/unknown/path");
    renderApp();
    await waitFor(() => expect(screen.getByText(/welcome back/i)).toBeInTheDocument());
  });

  it("renders dashboard when authenticated and visits /dashboard", async () => {
    localStorage.setItem("token", makeToken({ sub: "1" }));
    global.fetch = vi.fn((url) => {
      if (url.endsWith("/tasks/stats")) {
        return Promise.resolve({ ok: true, status: 200, json: async () => ({ total: 0, active: 0, completed: 0 }) });
      }
      if (url.endsWith("/tasks")) {
        return Promise.resolve({ ok: true, status: 200, json: async () => [] });
      }
      return Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
    });

    window.history.pushState({}, "", "/dashboard");
    renderApp();
    await waitFor(() => expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText(/task overview/i)).toBeInTheDocument());
  });

  it("renders tasks page when authenticated and visits /tasks", async () => {
    localStorage.setItem("token", makeToken({ sub: "1" }));
    global.fetch = vi.fn((url) => {
      if (url.endsWith("/tasks")) {
        return Promise.resolve({ ok: true, status: 200, json: async () => [] });
      }
      return Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
    });

    window.history.pushState({}, "", "/tasks");
    renderApp();
    await waitFor(() => expect(screen.getByRole("heading", { name: "Tasks" })).toBeInTheDocument());
  });

  it("redirects root to login when unauthenticated", async () => {
    window.history.pushState({}, "", "/");
    renderApp();
    await waitFor(() => expect(screen.getByText(/welcome back/i)).toBeInTheDocument());
  });
});
