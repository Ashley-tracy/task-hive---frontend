import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PasswordField } from "../components/ui/PasswordField";

describe("PasswordField", () => {
  it("renders label and input", () => {
    render(<PasswordField value="" onChange={() => {}} label="Password" placeholder="Enter pw" />);
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter pw")).toBeInTheDocument();
  });

  it("toggles password visibility", () => {
    render(<PasswordField value="secret" onChange={() => {}} label="Password" />);
    const input = screen.getByLabelText(/password/i);
    expect(input.type).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: /show/i }));
    expect(input.type).toBe("text");
    fireEvent.click(screen.getByRole("button", { name: /hide/i }));
    expect(input.type).toBe("password");
  });

  it("calls onChange on input", () => {
    const onChange = vi.fn();
    render(<PasswordField value="" onChange={onChange} label="Password" />);
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "newp" } });
    expect(onChange).toHaveBeenCalledWith("newp");
  });

  it("shows strength meter when showStrength is true and value present", () => {
    render(<PasswordField value="abc123XYZ!" onChange={() => {}} label="Password" showStrength />);
    expect(screen.getByText(/strength/i)).toBeInTheDocument();
  });

  it("shows 'Very weak' for short password", () => {
    render(<PasswordField value="a" onChange={() => {}} label="Password" showStrength />);
    expect(screen.getByText(/very weak/i)).toBeInTheDocument();
  });

  it("shows 'Very strong' for complex password", () => {
    render(<PasswordField value="Abcd1234!@#$xyz" onChange={() => {}} label="Password" showStrength />);
    expect(screen.getByText(/very strong/i)).toBeInTheDocument();
  });

  it("shows suggestions for weak password", () => {
    render(<PasswordField value="a" onChange={() => {}} label="Password" showStrength />);
    expect(screen.getByText(/at least 8/i)).toBeInTheDocument();
  });

  it("shows error message when passed", () => {
    render(<PasswordField value="" onChange={() => {}} label="Password" error="Required" />);
    expect(screen.getByText("Required")).toBeInTheDocument();
  });
});
