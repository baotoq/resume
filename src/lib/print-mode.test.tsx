import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  PRINT_MODE_ATTRIBUTE,
  PrintModeListener,
  usePrintMode,
} from "./print-mode";

function PrintModeProbe() {
  return <span>{usePrintMode() ? "print" : "screen"}</span>;
}

afterEach(() => {
  document.documentElement.removeAttribute(PRINT_MODE_ATTRIBUTE);
});

describe("PrintModeListener", () => {
  it("enters print mode on beforeprint and leaves it on afterprint", () => {
    // Arrange
    render(<PrintModeListener />);

    // Act
    window.dispatchEvent(new Event("beforeprint"));
    const duringPrint =
      document.documentElement.hasAttribute(PRINT_MODE_ATTRIBUTE);
    window.dispatchEvent(new Event("afterprint"));
    const afterPrint =
      document.documentElement.hasAttribute(PRINT_MODE_ATTRIBUTE);

    // Assert
    expect(duringPrint).toBe(true);
    expect(afterPrint).toBe(false);
  });

  it("stops listening once unmounted", () => {
    // Arrange
    const { unmount } = render(<PrintModeListener />);
    unmount();

    // Act
    window.dispatchEvent(new Event("beforeprint"));

    // Assert
    expect(document.documentElement.hasAttribute(PRINT_MODE_ATTRIBUTE)).toBe(
      false,
    );
  });
});

describe("usePrintMode", () => {
  it("re-renders when print mode is entered and left", async () => {
    // Arrange
    render(
      <>
        <PrintModeListener />
        <PrintModeProbe />
      </>,
    );
    expect(screen.getByText("screen")).toBeInTheDocument();

    // Act
    await act(async () => {
      window.dispatchEvent(new Event("beforeprint"));
    });

    // Assert
    expect(screen.getByText("print")).toBeInTheDocument();

    // Act
    await act(async () => {
      window.dispatchEvent(new Event("afterprint"));
    });

    // Assert
    expect(screen.getByText("screen")).toBeInTheDocument();
  });
});
