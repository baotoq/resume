// @vitest-environment node
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { encrypt } from "@/lib/diagrams";
import { GET } from "./[name]/route";
import { POST } from "./route";

vi.mock("node:fs/promises", () => ({ readFile: vi.fn() }));

const URL = "http://localhost/api/diagrams";
const IMAGE = Buffer.from("diagram");
const KEY = randomBytes(32);

const login = (password: string) =>
  POST(
    new NextRequest(URL, {
      method: "POST",
      body: JSON.stringify({ password }),
    }),
  );

const view = (cookie = "", name = "service-map") =>
  GET(new NextRequest(`${URL}/${name}`, { headers: { cookie } }), {
    params: Promise.resolve({ name }),
  });

describe("/api/diagrams", () => {
  beforeEach(() => {
    vi.stubEnv("SERVICE_MAP_KEY", KEY.toString("hex"));
    vi.stubEnv("SERVICE_MAP_PASSWORD", "open sesame");
    vi.mocked(readFile).mockResolvedValue(Buffer.from(encrypt(IMAGE, KEY)));
  });

  it("returns the image after the correct password", async () => {
    // Arrange
    const loggedIn = await login("open sesame");
    const cookie = loggedIn.headers.get("set-cookie")?.split(";")[0];

    // Act
    const response = await view(cookie);

    // Assert
    expect(loggedIn.status).toBe(204);
    expect(response.status).toBe(200);
    expect(Buffer.from(await response.arrayBuffer())).toEqual(IMAGE);
  });

  it("rejects a wrong password without a cookie", async () => {
    // Arrange & Act
    const response = await login("wrong");

    // Assert
    expect(response.status).toBe(401);
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it.each(["", "diagrams=9999999999999.forged"])(
    "hides the image for cookie '%s'",
    async (cookie) => {
      // Arrange & Act
      const response = await view(cookie);

      // Assert
      expect(response.status).toBe(401);
    },
  );

  it("rejects an old session once the password changes", async () => {
    // Arrange
    const loggedIn = await login("open sesame");
    const cookie = loggedIn.headers.get("set-cookie")?.split(";")[0];
    vi.stubEnv("SERVICE_MAP_PASSWORD", "new password");

    // Act
    const response = await view(cookie);

    // Assert
    expect(response.status).toBe(401);
  });

  it("returns 404 for a name that is not a diagram", async () => {
    // Arrange
    const loggedIn = await login("open sesame");
    const cookie = loggedIn.headers.get("set-cookie")?.split(";")[0];

    // Act
    const response = await view(cookie, "../resume");

    // Assert
    expect(response.status).toBe(404);
  });

  it("is unavailable without secrets", async () => {
    // Arrange
    vi.stubEnv("SERVICE_MAP_KEY", "");

    // Act
    const response = await login("open sesame");

    // Assert
    expect(response.status).toBe(503);
  });
});
