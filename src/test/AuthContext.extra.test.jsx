import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { AuthProvider, useAuth } from "../contexts/AuthContext";

// Build a JWT the way PyJWT does: base64url, no padding.
function makeJwt(payload) {
  const b64url = (obj) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${b64url({ alg: "HS256" })}.${b64url(payload)}.sig`;
}

function Probe() {
  const { user, loading, login } = useAuth();
  return (
    <div>
      <span data-testid="state">{loading ? "loading" : user ? `user:${user.id}` : "no-user"}</span>
      <button onClick={() => login(makeJwt({ sub: "5" })).catch(() => {})}>login</button>
    </div>
  );
}

const down = () => Promise.resolve({ ok: false, status: 404, json: async () => ({ detail: "no" }) });
const rejected = () => Promise.resolve({ ok: false, status: 401, json: async () => ({ detail: "Invalid or expired token" }) });

describe("AuthContext: sessions", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = vi.fn(down);
  });

  it("reads base64url tokens (with - and _ characters) in the fallback", async () => {
    // sub chosen so the payload encodes with url-safe characters
    localStorage.setItem("token", makeJwt({ sub: "123", note: "???>>>" }));
    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("user:123"));
  });

  it("does not trust an expired token when /users/me is unavailable", async () => {
    localStorage.setItem("token", makeJwt({ sub: "1", exp: Math.floor(Date.now() / 1000) - 60 }));
    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("no-user"));
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("logs out when the server rejects the stored token", async () => {
    localStorage.setItem("token", makeJwt({ sub: "1" }));
    global.fetch = vi.fn(rejected);
    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("no-user"));
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("login() resolves only after the user is set", async () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("no-user"));
    fireEvent.click(screen.getByText("login"));
    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("user:5"));
  });
});
