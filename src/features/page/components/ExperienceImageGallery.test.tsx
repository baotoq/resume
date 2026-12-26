import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ExperienceImageGallery } from "./ExperienceImageGallery";

const IMAGES = ["/img1.png", "/img2.png", "/img3.png"];

async function openAt(position: number, images = IMAGES) {
  const user = userEvent.setup();
  render(<ExperienceImageGallery images={images} />);
  await user.click(
    screen.getByRole("button", { name: `Project screenshot ${position}` }),
  );
  return user;
}

describe("ExperienceImageGallery lightbox", () => {
  it("renders nothing without images", () => {
    // Arrange & Act
    const { container } = render(<ExperienceImageGallery images={[]} />);

    // Assert
    expect(container).toBeEmptyDOMElement();
  });

  it("opens a dialog with an accessible title", async () => {
    // Arrange & Act
    await openAt(1);

    // Assert
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Image Lightbox")).toBeInTheDocument();
  });

  it("shows the clicked image", async () => {
    // Arrange & Act
    await openAt(2);

    // Assert
    expect(
      screen.getByRole("img", { name: "Screenshot 2 of 3" }),
    ).toBeVisible();
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
  });

  it("hides the counter for a single image", async () => {
    // Arrange & Act
    await openAt(1, ["/solo.png"]);

    // Assert
    expect(screen.queryByText(/\/ 1/)).not.toBeInTheDocument();
  });

  it("advances with the next button", async () => {
    // Arrange
    const user = await openAt(1);

    // Act
    await user.click(screen.getByRole("button", { name: /next image/i }));

    // Assert
    expect(
      screen.getByRole("img", { name: "Screenshot 2 of 3" }),
    ).toBeVisible();
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
  });

  it("wraps from first to last with the previous button", async () => {
    // Arrange
    const user = await openAt(1);

    // Act
    await user.click(screen.getByRole("button", { name: /previous image/i }));

    // Assert
    expect(
      screen.getByRole("img", { name: "Screenshot 3 of 3" }),
    ).toBeVisible();
  });

  it("wraps from last to first with the next button", async () => {
    // Arrange
    const user = await openAt(3);

    // Act
    await user.click(screen.getByRole("button", { name: /next image/i }));

    // Assert
    expect(
      screen.getByRole("img", { name: "Screenshot 1 of 3" }),
    ).toBeVisible();
  });

  it("navigates with the arrow keys", async () => {
    // Arrange
    const user = await openAt(1);

    // Act
    await user.keyboard("{ArrowRight}");

    // Assert
    expect(screen.getByText("2 / 3")).toBeInTheDocument();

    // Act
    await user.keyboard("{ArrowLeft}");

    // Assert
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
  });

  it("closes with the close button", async () => {
    // Arrange
    const user = await openAt(1);

    // Act
    await user.click(screen.getByRole("button", { name: /close lightbox/i }));

    // Assert
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes on Escape", async () => {
    // Arrange
    const user = await openAt(1);

    // Act
    await user.keyboard("{Escape}");

    // Assert
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows the clicked image again after browsing and reopening", async () => {
    // Arrange
    const user = await openAt(2);
    await user.click(screen.getByRole("button", { name: /next image/i }));
    await user.keyboard("{Escape}");

    // Act
    await user.click(
      screen.getByRole("button", { name: "Project screenshot 2" }),
    );

    // Assert
    expect(
      screen.getByRole("img", { name: "Screenshot 2 of 3" }),
    ).toBeVisible();
  });
});
