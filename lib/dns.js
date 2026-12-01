// Minimal DNS wire-format helpers (RFC 1035)
export function parseQuestion(buf) {
  if (buf.length < 12) throw new Error("short packet");
  let off = 12; const labels = [];
  while (true) {
    const len = buf[off];
    if (len === undefined) throw new Error("bad name");
    if (len === 0) { off++; break; }
    if (len & 0xc0) throw new Error("compressed question");
    labels.push(buf.subarray(off + 1, off + 1 + len).toString("latin1"));
    off += 1 + len;
  }
  if (off + 4 > buf.length) throw new Error("short question");
  return { name: labels.join("."), type: buf.readUInt16BE(off), end: off + 4 };
}

// Blocked answer: 0.0.0.0 for A, :: for AAAA, empty NOERROR for other types
export function blockedResponse(query, q, ttl) {
  const header = Buffer.alloc(12);
  query.copy(header, 0, 0, 2);                        // same ID
  header[2] = 0x80 | (query[2] & 0x01);               // QR=1, keep RD
  header[3] = 0x80;                                   // RA=1, RCODE=0
  header.writeUInt16BE(1, 4);                         // QDCOUNT
  const question = query.subarray(12, q.end);
  let rdata = null;
  if (q.type === 1) rdata = Buffer.alloc(4);
  if (q.type === 28) rdata = Buffer.alloc(16);
  if (!rdata) return Buffer.concat([header, question]);
  header.writeUInt16BE(1, 6);                         // ANCOUNT
  const rr = Buffer.alloc(12);
  rr.writeUInt16BE(0xc00c, 0);                        // pointer to question name
  rr.writeUInt16BE(q.type, 2);
  rr.writeUInt16BE(1, 4);                             // class IN
  rr.writeUInt32BE(ttl, 6);
  rr.writeUInt16BE(rdata.length, 10);
  return Buffer.concat([header, question, rr, rdata]);
}

export function servfail(query) {
  const b = Buffer.from(query.subarray(0, 12));
  b[2] = 0x80 | (query[2] & 0x01); b[3] = 0x82;       // RCODE=2
  b.writeUInt32BE(0, 6); b.writeUInt16BE(0, 10);
  b.writeUInt16BE(0, 4);
  return b;
}
