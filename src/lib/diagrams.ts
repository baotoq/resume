import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

const IV_BYTES = 12;
const TAG_BYTES = 16;

export const SESSION_COOKIE = "diagrams";

export const SESSION_SECONDS = 12 * 60 * 60;

export interface DiagramSecrets {
  key: Buffer;
  password: string;
}

export function readSecrets(): DiagramSecrets | null {
  const key = Buffer.from(process.env.SERVICE_MAP_KEY ?? "", "hex");
  const password = process.env.SERVICE_MAP_PASSWORD ?? "";
  return key.length === 32 && password ? { key, password } : null;
}

export function encrypt(data: Buffer, key: Buffer): Buffer {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const body = Buffer.concat([cipher.update(data), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]);
}

export function decrypt(data: Buffer, key: Buffer): Buffer {
  const decipher = createDecipheriv(
    "aes-256-gcm",
    key,
    data.subarray(0, IV_BYTES),
    { authTagLength: TAG_BYTES },
  );
  decipher.setAuthTag(data.subarray(IV_BYTES, IV_BYTES + TAG_BYTES));
  return Buffer.concat([
    decipher.update(data.subarray(IV_BYTES + TAG_BYTES)),
    decipher.final(),
  ]);
}

function sameText(a: string, b: string): boolean {
  const digest = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export function isPasswordCorrect(
  input: string,
  { password }: DiagramSecrets,
): boolean {
  return sameText(input, password);
}

function sign(expiresAt: number, { key, password }: DiagramSecrets): string {
  return createHmac("sha256", key)
    .update(`${expiresAt}:${password}`)
    .digest("hex");
}

export function createSession(secrets: DiagramSecrets): string {
  const expiresAt = Date.now() + SESSION_SECONDS * 1000;
  return `${expiresAt}.${sign(expiresAt, secrets)}`;
}

export function isSessionValid(
  session: string | undefined,
  secrets: DiagramSecrets,
): boolean {
  const [expiresAt, signature] = (session ?? "").split(".");
  return (
    Number(expiresAt) > Date.now() &&
    sameText(signature ?? "", sign(Number(expiresAt), secrets))
  );
}
