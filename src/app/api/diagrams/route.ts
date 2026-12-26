import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createSession,
  isPasswordCorrect,
  readSecrets,
  SESSION_COOKIE,
  SESSION_SECONDS,
} from "@/lib/diagrams";

const LoginSchema = z.object({ password: z.string().min(1).max(200) });

export async function POST(request: NextRequest) {
  const secrets = readSecrets();
  if (!secrets) return new NextResponse(null, { status: 503 });

  const login = LoginSchema.safeParse(await request.json().catch(() => null));
  if (!login.success || !isPasswordCorrect(login.data.password, secrets)) {
    return new NextResponse(null, { status: 401 });
  }

  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(SESSION_COOKIE, createSession(secrets), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/diagrams",
    maxAge: SESSION_SECONDS,
  });
  return response;
}
