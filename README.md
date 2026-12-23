# Agent Backend Starter (Neon agent-stack + x402 payment glue)

Neon now markets a full agent-facing backend: serverless Postgres with branching, managed auth, object storage that branches with the database, functions, and an AI gateway. Their onboarding ships a paste-prompt for your coding agent and published agent-skills docs.

What that onboarding does not ship: **the payment rails**. If your agent-facing API should be machine-payable, you still have to make each endpoint speak HTTP 402, serve a correct challenge, and expose discovery.

This starter is that missing glue. It is a small, readable template your coding agent can wire in one pass:

- a Neon serverless Postgres route (the data call),
- an x402 v2 payment wall in front of it (challenge -> retry with payload -> serve),
- a discovery file so enumerating agents can find the paid surface.

## Dream Customer

Solo developers shipping an agent-facing API on Vercel or similar. The pain is not the database; it is the week of plumbing between "the query works" and "an agent can pay for the query". Budget: $20-100/month of infrastructure. Trigger: reading Neon's "your agent can build your whole backend" onboarding and realizing the billable part is still missing.

## What is in the box

```
template/
  api/
    paywall.mjs     # x402 v2 challenge builder (exact scheme, Base USDC default)
    data.mjs        # example Neon serverless route behind the wall
  lib/
    x402-challenge.mjs
  .env.example
SKILL.md            # paste this into your coding agent instead of reading the README
```

## Quickstart

1. Create a Neon project (their agent onboarding does this from your chat).
2. Copy `template/` into your project and set the values in `.env.example`:
   - `DATABASE_URL` - Neon connection string (pooled endpoint),
   - `PAY_TO` - the wallet address that receives payments,
   - `PRICE_ATOMIC` - price in micro-USDC units (6 decimals; `1000` = $0.001).
3. Paste `SKILL.md` into your coding agent and ask it to wire the routes.
4. Deploy, then verify the wall the way buyers will:

```bash
curl -sS -D - -o /dev/null https://your-app.example.com/api/data
# expect: HTTP 402, one WWW-Authenticate header, JSON body with x402Version: 2,
# an accepts array (amount == PRICE_ATOMIC), payTo, resource url and description
```

## Honest limits

- The challenge shape here follows the x402 v2 `exact` scheme with Base USDC as the default rail. Check the current spec and your facilitator's requirements before going live; fields move.
- This is glue, not a facilitator. Settling payments needs a facilitator or your own settlement logic.
- The default is one rail on purpose. Add rails when a buyer or channel requires them, not before.
- Nothing here is legal or accounting advice; irreversible on-chain payments mean your own refund policy matters.

## Why open

Seller-side conformance is what we do all day (650+ machine-payable endpoints indexed, daily live probes with published receipts). The fastest way to a healthy agent market is more sellers whose surfaces actually answer. Take it, wire it, probe it.

Sipiteno Ltd - sipiteno.com - free agent-commerce readiness scan: https://sipiteno.com/agent-commerce-check
