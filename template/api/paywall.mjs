// Payment wall for an agent-facing route.
// Bare request  -> 402 challenge (exactly one WWW-Authenticate header + JSON body).
// Paid retry    -> hand the payload to your facilitator/settlement layer, then serve.
//               (Settlement is NOT included: wire your facilitator here.)
import { buildChallenge, challengeHeader } from "../lib/x402-challenge.mjs";

export function requirePayment(req, res) {
  const PAY_TO = process.env.PAY_TO;
  const PRICE_ATOMIC = process.env.PRICE_ATOMIC;
  if (!PAY_TO || !PRICE_ATOMIC) {
    res.status = 500;
    res.body = { error: "misconfigured", note: "PAY_TO and PRICE_ATOMIC must be set" };
    return false;
  }
  const proto = req.headers["x-forwarded-proto"] || "https";
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const resourceUrl = `${proto}://${host}${req.url?.split("?")[0] || ""}`;
  const body = buildChallenge({
    resourceUrl,
    description: process.env.RESOURCE_DESCRIPTION || "Paid API response",
    payTo: PAY_TO,
    amountAtomic: PRICE_ATOMIC,
  });

  // A paid retry carries the payload header per the x402 spec - pass it to your
  // facilitator for verification, then serve. Placeholder below; wire yours.
  const paymentPayload = req.headers["payment"] || req.headers["x-payment"];
  if (paymentPayload) {
    // TODO: verify + settle via your facilitator, then return true with the result.
    res.status = 402;
    res.body = { ...body, error: "settlement_not_wired" };
    res.headers = { "WWW-Authenticate": challengeHeader(body) };
    return false;
  }

  res.status = 402;
  res.body = body;
  res.headers = { "WWW-Authenticate": challengeHeader(body) };
  return false;
}
