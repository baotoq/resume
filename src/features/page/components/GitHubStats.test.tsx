import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { GitHubStats } from "./GitHubStats";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("shows public GitHub stats including zero counts", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        Response.json({ public_repos: 3, stars: 0, followers: 11 }),
      ),
  );
  render(<GitHubStats github="https://github.com/baotoq" />);
  expect(await screen.findByText("Public repos")).toBeInTheDocument();
  expect(
    screen.getAllByRole("definition").map((item) => item.textContent),
  ).toEqual(["3", "0", "11"]);
});

it("keeps the GitHub profile link without inventing counts on failure", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response(null, { status: 204 })),
  );
  render(<GitHubStats github="https://github.com/baotoq" />);
  expect(await screen.findByRole("link")).toHaveAttribute(
    "href",
    "https://github.com/baotoq",
  );
  expect(screen.queryByRole("definition")).toBeNull();
});
