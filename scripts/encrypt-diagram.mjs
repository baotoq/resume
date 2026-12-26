import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { encrypt } from "../src/lib/diagrams.ts";

const [source] = process.argv.slice(2);
const key = Buffer.from(process.env.SERVICE_MAP_KEY ?? "", "hex");
if (!source?.endsWith(".png") || key.length !== 32) {
  console.error(
    "Usage: SERVICE_MAP_KEY=<64 hex characters> pnpm encrypt:diagram <image.png>",
  );
  process.exit(1);
}

await writeFile(
  `src/data/diagrams/${basename(source)}.enc`,
  encrypt(await readFile(source), key),
);
