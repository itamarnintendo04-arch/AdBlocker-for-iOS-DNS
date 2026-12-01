import { TOKEN, UPSTREAMS, BLOCKED_TTL } from "../config.js";
import { isBlocked } from "../lib/blocklist.js";
import { parseQuestion, blockedResponse, servfail } from "../lib/dns.js";

const MIME = "application/dns-message";
const reply = (body) => new Response(body, { headers: { "content-type": MIME, "cache-control": "no-store" } });

async function forward(query) {
  for (const url of UPSTREAMS) {
    try {
      const res = await fetch(url, {
        method: "POST", body: query,
        headers: { "content-type": MIME, accept: MIME },
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) return Buffer.from(await res.arrayBuffer());
    } catch {}
  }
  return null;
}

async function handle(request, query) {
  const url = new URL(request.url);
  if (!TOKEN || url.searchParams.get("token") !== TOKEN) return new Response("Not found", { status: 404 });
  if (!query || query.length < 12) return new Response("Bad request", { status: 400 });
  let q;
  try { q = parseQuestion(query); } catch { return reply(servfail(query)); }
  if (isBlocked(q.name)) return reply(blockedResponse(query, q, BLOCKED_TTL));
  return reply((await forward(query)) ?? servfail(query));
}

export async function GET(request) {
  const dns = new URL(request.url).searchParams.get("dns");
  return handle(request, dns ? Buffer.from(dns, "base64url") : null);
}

export async function POST(request) {
  return handle(request, Buffer.from(await request.arrayBuffer()));
}
