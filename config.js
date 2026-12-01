// Secret path segment: only someone with this token can use the DNS server.
// Set it in Vercel: Project Settings -> Environment Variables -> DNS_TOKEN
// (the repo is public, so the token must NOT be written in the code).
export const TOKEN = process.env.DNS_TOKEN || "";

// Upstream resolvers for non-blocked queries (DNS-over-HTTPS, tried in order).
export const UPSTREAMS = [
  "https://cloudflare-dns.com/dns-query",
  "https://dns.quad9.net/dns-query",
];

// Blocklists downloaded at every build (one domain per line, blocks subdomains too).
export const BLOCKLISTS = [
  "https://raw.githubusercontent.com/hagezi/dns-blocklists/main/wildcard/pro-onlydomains.txt",
];

export const BLOCKED_TTL = 300;
