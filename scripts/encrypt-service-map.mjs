import { readFile, writeFile } from "node:fs/promises";
import { encrypt } from "../src/lib/service-map.ts";

const [source] = process.argv.slice(2);
const key = Buffer.from(process.env.SERVICE_MAP_KEY ?? "", "hex");
if (!source || key.length !== 32) {
  console.error(
    "Usage: SERVICE_MAP_KEY=<64 hex characters> pnpm encrypt:service-map <image.png>",
  );
  process.exit(1);
}

await writeFile(
  "src/data/service-map.png.enc",
  encrypt(await readFile(source), key),
);
