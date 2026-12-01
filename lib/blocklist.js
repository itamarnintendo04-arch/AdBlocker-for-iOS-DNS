import { readFileSync } from "node:fs";
import { join } from "node:path";

const load = (file) => {
  try {
    return new Set(readFileSync(join(process.cwd(), file), "utf8").split("\n")
      .map((l) => l.trim().toLowerCase()).filter((l) => l && !l.startsWith("#")));
  } catch { return new Set(); }
};

let block, allow;
const init = () => {
  if (!block) { block = load("data/blocklist.txt"); allow = load("lists/allow.txt"); }
};

// Checks the name and every parent domain (ads.x.example.com -> x.example.com -> example.com)
const matches = (set, name) => {
  for (let d = name; d; ) {
    if (set.has(d)) return true;
    const i = d.indexOf(".");
    d = i < 0 ? "" : d.slice(i + 1);
  }
  return false;
};

export function isBlocked(name) {
  init();
  name = name.toLowerCase().replace(/\.$/, "");
  return !matches(allow, name) && matches(block, name);
}
export const blocklistSize = () => (init(), block.size);
