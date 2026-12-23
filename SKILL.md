---
name: agent-backend-starter
description: Wire a Neon agent-facing API with an x402 v2 payment wall in one pass. Use when the user's project already has or plans a Neon (Databricks) backend and the endpoints should be machine-payable.
---

# Agent Backend Starter (Neon + x402 glue)

Goal: turn a working Neon-backed API route into a machine-payable agent surface, then verify it the way buyer agents will.

## Steps

1. **Read the user's values first.** Ask nothing if `.env` already carries `DATABASE_URL`, `PAY_TO`, and `PRICE_ATOMIC`. If `PAY_TO` or `PRICE_ATOMIC` is missing, stop and ask the user - never invent a wallet address or a price.
2. **Copy the template.** Copy `template/lib/x402-challenge.mjs` and `template/api/paywall.mjs` into the project's API layer. Keep them as two files: the challenge builder is pure and testable; the wall reads env and calls it.
3. **Wire the protected route.** Follow `template/api/data.mjs`: resolve the Neon client from `DATABASE_URL` (pooled connection string), run the query, but gate the handler behind `requirePayment(req)` before touching the database.
4. **Serve discovery.** Expose a JSON resource list at the project's well-known path so enumerating agents can see the paid surface. One entry per paid route: url, method, description, and the price in the same atomic units as the wall. Keep the price in both places identical - a mismatch is a false price claim to every agent that reads it.
5. **Verify like a buyer.** Before calling anything done:
   - bare `GET` on the protected route returns HTTP 402 with exactly one `WWW-Authenticate` header,
   - the JSON body carries `x402Version: 2`, an `accepts` array whose Base USDC entry has `amount === PRICE_ATOMIC` (string, atomic units), `payTo` equal to env, and a `resource.url`/`description`,
   - the paid retry path is NOT testable without funds - say so, do not fake a settle.
6. **Report.** Show the user the curl verification output, the discovery file, and the env keys that must exist in production.

## Honest limits

- Challenge fields move; check the current x402 spec and your facilitator's docs before shipping. This template follows the v2 `exact` scheme shape with Base USDC as the default rail.
- This is glue, not a facilitator. Settlement needs a facilitator or your own logic.
- One rail by default. Add rails only when a buyer or channel requires them.
