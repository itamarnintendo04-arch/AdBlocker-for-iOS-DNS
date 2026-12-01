// Serves the iOS configuration profile for this server (host taken from the request).
import { createHash } from "node:crypto";
import { TOKEN } from "../config.js";

const uuid = (s) => {
  const h = createHash("sha256").update(s).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`.toUpperCase();
};

export function GET(request) {
  const url = new URL(request.url);
  if (!TOKEN || url.searchParams.get("token") !== TOKEN) return new Response("Not found", { status: 404 });
  const host = request.headers.get("x-forwarded-host") || url.host;
  const server = `https://${host}/${TOKEN}/dns-query`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>DNSSettings</key>
      <dict>
        <key>DNSProtocol</key><string>HTTPS</string>
        <key>ServerURL</key><string>${server}</string>
      </dict>
      <key>PayloadDisplayName</key><string>My AdBlock DNS</string>
      <key>PayloadIdentifier</key><string>app.myadblockdns.${host}.dns</string>
      <key>PayloadType</key><string>com.apple.dnsSettings.managed</string>
      <key>PayloadUUID</key><string>${uuid("dns" + host)}</string>
      <key>PayloadVersion</key><integer>1</integer>
    </dict>
  </array>
  <key>PayloadDescription</key><string>חוסם פרסומות ומעקב בכל האפליקציות דרך שרת ה-DNS הפרטי שלך (${host})</string>
  <key>PayloadDisplayName</key><string>My AdBlock DNS</string>
  <key>PayloadIdentifier</key><string>app.myadblockdns.${host}</string>
  <key>PayloadRemovalDisallowed</key><false/>
  <key>PayloadType</key><string>Configuration</string>
  <key>PayloadUUID</key><string>${uuid("profile" + host)}</string>
  <key>PayloadVersion</key><integer>1</integer>
</dict>
</plist>`;
  return new Response(xml, {
    headers: {
      "content-type": "application/x-apple-aspen-config; charset=utf-8",
      "content-disposition": 'attachment; filename="MyAdBlockDNS.mobileconfig"',
      "cache-control": "no-store",
    },
  });
}
