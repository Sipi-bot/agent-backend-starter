// Pure x402 v2 challenge builder for an agent-facing route.
// Default rail: exact scheme, Base (eip155:8453), USDC. Fill values from env at the wall layer.
// Fields follow the x402 v2 exact scheme shape; verify against the current spec + your facilitator before shipping.

const BASE_CHAIN = "eip155:8453";
const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"; // USDC on Base

/**
 * Build the JSON body a 402 response carries.
 * @param {object} p
 * @param {string} p.resourceUrl   absolute URL of the paid resource
 * @param {string} p.description   what a buyer gets for one call
 * @param {string} p.payTo         wallet address that receives payment (from env)
 * @param {string} p.amountAtomic  price as a string in atomic units (6 decimals for USDC; "1000" = $0.001)
 * @param {string} [p.error]       optional machine-readable error (e.g. invalid_payload)
 */
export function buildChallenge({ resourceUrl, description, payTo, amountAtomic, error }) {
  if (!/^0x[a-fA-F0-9]{40}$/.test(payTo || "")) {
    throw new Error("payTo must be a 20-byte hex address");
  }
  if (!/^\d+$/.test(amountAtomic || "")) {
    throw new Error("amountAtomic must be a decimal string in atomic units");
  }
  const body = {
    x402Version: 2,
    error,
    resource: {
      url: resourceUrl,
      description,
      mimeType: "application/json",
    },
    accepts: [
      {
        scheme: "exact",
        network: BASE_CHAIN,
        asset: BASE_USDC,
        payTo,
        amount: amountAtomic,
      },
    ],
  };
  if (!error) delete body.error;
  return body;
}

/**
 * Serialize the WWW-Authenticate header (slim form; full terms live in the body).
 */
export function challengeHeader(body) {
  const accepts = body.accepts[0];
  const params = [
    `scheme="${accepts.scheme}"`,
    `network="${accepts.network}"`,
    `asset="${accepts.asset}"`,
    `payTo="${accepts.payTo}"`,
    `amount="${accepts.amount}"`,
  ].join(", ");
  return `x402 ${params}`;
}
