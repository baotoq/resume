import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  decrypt,
  isSessionValid,
  readSecrets,
  SESSION_COOKIE,
} from "@/lib/diagrams";

const NO_STORE = { "Cache-Control": "private, no-store" };
const NameSchema = z.enum(["comments-to-carts", "service-map"]);

function refuse(status: number) {
  return new NextResponse(null, { status, headers: NO_STORE });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> },
) {
  const secrets = readSecrets();
  if (!secrets) return refuse(503);
  if (!isSessionValid(request.cookies.get(SESSION_COOKIE)?.value, secrets)) {
    return refuse(401);
  }
  const name = NameSchema.safeParse((await params).name);
  if (!name.success) return refuse(404);

  const file = await readFile(
    join(process.cwd(), "src/data/diagrams", `${name.data}.png.enc`),
  );
  return new NextResponse(new Uint8Array(decrypt(file, secrets.key)), {
    headers: { ...NO_STORE, "Content-Type": "image/png" },
  });
}
