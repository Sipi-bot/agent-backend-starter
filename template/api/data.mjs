// Example Neon serverless route behind the payment wall.
// Framework-agnostic on purpose; adapt the req/res shape to your runtime.
import { neon } from "@neondatabase/serverless";
import { requirePayment } from "./paywall.mjs";

const sql = neon(process.env.DATABASE_URL); // pooled connection string

export default async function handler(req, res) {
  // 1. Payment wall first: bare requests get the 402 challenge, never the data.
  const allowed = requirePayment(req, res);
  if (!allowed) {
    for (const [k, v] of Object.entries(res.headers || {})) res.setHeader?.(k, v);
    res.statusCode = res.status;
    res.end(JSON.stringify(res.body));
    return;
  }

  // 2. Verified payment would reach here (facilitator wired in paywall.mjs).
  const rows = await sql`SELECT now() as served_at`;
  res.statusCode = 200;
  res.setHeader?.("content-type", "application/json");
  res.end(JSON.stringify({ result: rows }));
}
