import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createSession,
  decrypt,
  isPasswordCorrect,
  isSessionValid,
  readSecrets,
  SESSION_SECONDS,
} from "@/lib/service-map";

const COOKIE = "service-map";
const NO_STORE = { "Cache-Control": "private, no-store" };
const LoginSchema = z.object({ password: z.string().min(1).max(200) });

function reply(status: number) {
  return new NextResponse(null, { status, headers: NO_STORE });
}

export async function POST(request: NextRequest) {
  const secrets = readSecrets();
  if (!secrets) return reply(503);

  const login = LoginSchema.safeParse(await request.json().catch(() => null));
  if (!login.success || !isPasswordCorrect(login.data.password, secrets)) {
    return reply(401);
  }

  const response = reply(204);
  response.cookies.set(COOKIE, createSession(secrets), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/service-map",
    maxAge: SESSION_SECONDS,
  });
  return response;
}

export async function GET(request: NextRequest) {
  const secrets = readSecrets();
  if (!secrets) return reply(503);
  if (!isSessionValid(request.cookies.get(COOKIE)?.value, secrets)) {
    return reply(401);
  }

  const file = await readFile(
    join(process.cwd(), "src/data/service-map.png.enc"),
  );
  return new NextResponse(new Uint8Array(decrypt(file, secrets.key)), {
    headers: { ...NO_STORE, "Content-Type": "image/png" },
  });
}
