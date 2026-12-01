# SHROME

**One ecosystem. Endless possibilities.**

SHROME is an early-stage concept for a connected technology ecosystem spanning:

- SHROME Search
- SHROME AI
- SHROME Mail
- SHROME Drive
- SHROME Workspace
- SHROME Developer

## Current implementation

- Public company website at the repository root.
- Live SHROME Search preview at `/search/`, retrieving public knowledge search results from Wikipedia's MediaWiki API.
- Server-side search endpoint at `/api/search`.
- Server-side SHROME AI endpoint at `/api/ai`, prepared for the OpenAI Responses API. It is deliberately disabled unless both `OPENAI_API_KEY` and `SHROME_AI_ENABLED=true` are configured in Vercel.
- The AI endpoint has request-length limits and a best-effort per-instance request throttle. This is not a substitute for durable global rate limiting, user authentication, abuse monitoring and spend limits; add those controls before enabling a paid model for public traffic.

## Important product status

Search currently searches Wikipedia only; it does not index the whole internet. Results link to the original Wikipedia pages. SHROME is independent and is not affiliated with the Wikimedia Foundation.

SHROME AI is not active in the public preview because no provider credentials are configured. The AI interface explains this instead of pretending that a static demo response is a live model answer. Never place an API key in browser code or commit it to this repository.

The company email/contact form on the main site is a front-end preview only. It does not store or send enquiries yet.

The six ecosystem products are plans, not launched services.

## Local preview

This is a static HTML/CSS/JavaScript site with Vercel Node.js functions in `api/`. Open `index.html` locally for the landing page. API routes require a Vercel-compatible local runtime.

## Deployment

The repository is linked to Vercel. Pushes to the `main` branch trigger deployments.

## Brand

- Name: SHROME
- Tagline: One ecosystem. Endless possibilities.
- Visual direction: midnight navy, electric blue and vibrant purple

Trademark, company-name and domain clearance should be completed before commercial launch.
