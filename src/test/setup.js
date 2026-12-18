import "@testing-library/jest-dom";
import { vi } from "vitest";
import { createElement } from "react";

// Mock GoogleLogin globally — renders a button that calls onSuccess with a fake credential
vi.mock("@react-oauth/google", async () => {
  const actual = await vi.importActual("@react-oauth/google");
  return {
    ...actual,
    GoogleLogin: ({ onSuccess, onError }) =>
      createElement(
        "button",
        {
          onClick: () => onSuccess({ credential: "fake-google-credential" }),
          "data-testid": "google-login-mock",
        },
        "Sign in with Google"
      ),
  };
});
