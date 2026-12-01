// Build step: download blocklists, merge with custom lists -> data/blocklist.txt
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { BLOCKLISTS } from "../config.js";

const clean = (text) =>
  text.split("\n").map((l) => l.trim().toLowerCase().replace(/^\*\./, ""))
    .filter((l) => l && !l.startsWith("#") && !l.startsWith("!") && l.includes("."));

const domains = new Set(clean(await readFile("lists/block.txt", "utf8")));
for (const url of BLOCKLISTS) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const list = clean(await res.text());
    list.forEach((d) => domains.add(d));
    console.log(`+ ${list.length} domains from ${url}`);
  } catch (e) {
    console.warn(`! failed to download ${url}: ${e.message}`);
  }
}
await mkdir("data", { recursive: true });
await writeFile("data/blocklist.txt", [...domains].join("\n"));
await mkdir("public", { recursive: true });
await writeFile("public/index.html", "<!doctype html><title>OK</title>");
console.log(`Blocklist total: ${domains.size} domains`);
