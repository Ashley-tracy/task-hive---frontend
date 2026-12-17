import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider } from "../contexts/AuthContext";
import { Login } from "../pages/Login";

function renderWithProviders(ui) {
  return render(
    <GoogleOAuthProvider clientId="test-client-id">
      <BrowserRouter>
        <AuthProvider>{ui}</AuthProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}

describe("Login page", () => {
  it("renders the welcome heading", () => {
    renderWithProviders(<Login />);
    expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
  });

  it("renders email and password inputs", () => {
    renderWithProviders(<Login />);
    expect(screen.getByPlaceholderText(/you@example.com/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter your password/i)).toBeInTheDocument();
  });

  it("renders the sign in button", () => {
    renderWithProviders(<Login />);
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
  });
});
