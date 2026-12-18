import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";

describe("Button", () => {
  it("renders children", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText("Click me")).toBeInTheDocument();
  });

  it("fires onClick", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Click</Button>);
    fireEvent.click(screen.getByText("Click"));
    expect(onClick).toHaveBeenCalled();
  });

  it("supports variants", () => {
    const { rerender } = render(<Button variant="primary">P</Button>);
    expect(screen.getByText("P").className).toContain("bg-primary");
    rerender(<Button variant="danger">D</Button>);
    expect(screen.getByText("D").className).toContain("bg-red-500");
  });

  it("can be disabled", () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByText("Disabled")).toBeDisabled();
  });
});

describe("Card", () => {
  it("renders children", () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText("Card content")).toBeInTheDocument();
  });
});

describe("Badge", () => {
  it("renders children", () => {
    render(<Badge>Active</Badge>);
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("supports variants", () => {
    render(<Badge variant="completed">Done</Badge>);
    expect(screen.getByText("Done").className).toContain("green");
  });
});

describe("Modal", () => {
  it("returns null when closed", () => {
    const { container } = render(<Modal open={false} onClose={() => {}} title="Title">Body</Modal>);
    expect(container.firstChild).toBeNull();
  });

  it("renders title and body when open", () => {
    render(<Modal open={true} onClose={() => {}} title="My Title">Body text</Modal>);
    expect(screen.getByText("My Title")).toBeInTheDocument();
    expect(screen.getByText("Body text")).toBeInTheDocument();
  });

  it("calls onClose when close button clicked", () => {
    const onClose = vi.fn();
    render(<Modal open={true} onClose={onClose} title="T">B</Modal>);
    fireEvent.click(screen.getByLabelText("Close"));
    expect(onClose).toHaveBeenCalled();
  });
});
