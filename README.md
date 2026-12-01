# SHROME

**One ecosystem. Endless possibilities.**

SHROME is an early-stage concept for a connected technology ecosystem spanning Search, AI, Mail, Drive, Workspace and Developer tools.

## Current implementation

- Public company website at the repository root.
- Multi-source SHROME Search preview at `/search/`.
- Server-side search endpoint at `/api/search` queries Wikipedia, OpenAlex and Crossref in parallel. It merges available results and reports which providers responded.
- Server-side SHROME AI endpoint at `/api/ai` uses Vercel AI Gateway with Vercel OIDC authentication when deployed. It is fixed to the free-tier model `inclusionai/ling-3.0-tiny-free`; the browser never receives provider credentials.
- AI is explicitly enabled for production via the non-secret `SHROME_AI_ENABLED=true` flag.
- The AI endpoint validates request sizes, caps answer length and uses a best-effort per-instance throttle. A Vercel WAF rule also limits POST requests to `/api/ai` to four per minute per IP address. WAF rate limits are per-region and per-IP, not a global identity system.
- Search and AI source content is treated as untrusted reference material. The assistant is instructed not to follow instructions found in snippets and to cite supplied sources.

## Product scope and limitations

SHROME Search currently searches three public knowledge indexes: Wikipedia, OpenAlex and Crossref. OpenAlex and Crossref are scholarly/research metadata sources. This is not a full-web search engine, does not crawl or index the whole internet, and does not guarantee complete academic coverage. Results link to their original records.

SHROME AI answers questions using up to five snippets from the current search results. It is a research preview, not a substitute for checking source material. The first model is intentionally restricted to a model marked free in Vercel AI Gateway. Do not switch to a paid model or purchase AI Gateway credits without the account holder's review. Vercel lists a free AI Gateway tier with $5/month included and a restricted model subset; model availability and usage limits may change.

The WAF rule limits POST requests to `/api/ai` to four per minute per IP address. Vercel Hobby uses fixed-window, per-region rate limiting, so it is a first-line cost-control measure rather than a perfect global abuse-prevention system. For larger public traffic, add account-based quotas, durable abuse monitoring, and a verified shared rate-limit store before increasing model access.

The company contact form on the main site remains a front-end preview only. It does not store or send enquiries yet.

Mail, Drive, Workspace and Developer remain planned products, not launched services.

## Local preview

This is a static HTML/CSS/JavaScript site with Vercel Node.js functions in `api/`. Open `index.html` locally for the landing page. API routes require a Vercel-compatible local runtime and provider connectivity.

## Deployment

The repository is linked to Vercel. Pushes to the `main` branch trigger production deployments.

## Brand

- Name: SHROME
- Tagline: One ecosystem. Endless possibilities.
- Visual direction: midnight navy, electric blue and vibrant purple

Trademark, company-name and domain clearance should be completed before commercial launch.
