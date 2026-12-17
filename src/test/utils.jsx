import { render } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider } from "../contexts/AuthContext";

export function renderWithProviders(ui, { route = "/" } = {}) {
  window.history.pushState({}, "", route);
  return render(
    <GoogleOAuthProvider clientId="test-client-id">
      <BrowserRouter>
        <AuthProvider>{ui}</AuthProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}
