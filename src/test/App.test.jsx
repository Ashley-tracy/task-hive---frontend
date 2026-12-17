import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "../App";

describe("App routing", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn(() => Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) }));
  });

  it("renders login page when not authenticated", async () => {
    window.history.pushState({}, "", "/login");
    render(
      <GoogleOAuthProvider clientId="test">
        <App />
      </GoogleOAuthProvider>
    );
    await waitFor(() => expect(screen.getByText(/welcome back/i)).toBeInTheDocument());
  });

  it("renders register page at /register", async () => {
    window.history.pushState({}, "", "/register");
    render(
      <GoogleOAuthProvider clientId="test">
        <App />
      </GoogleOAuthProvider>
    );
    await waitFor(() => expect(screen.getByText(/create an account/i)).toBeInTheDocument());
  });
});
