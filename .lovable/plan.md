## Problem the metrics point to

- Innovation (6) is the weakest score. The app currently has a static search page with a demo catalog and a non-streaming assistant sidebar. The live search is useful but not differentiated enough.
- Investment attractiveness (7) is held back by a missing revenue model and no clear B2B angle.

## Goal

Raise the perceived innovation and investment attractiveness of the app by delivering a genuinely differentiated AI shopping experience and a visible monetization path.

## What I will build

### 1. Real conversational AI shopping assistant (Innovation)

Add a dedicated chat-based assistant that replaces the sidebar textarea with a streaming, AI-powered conversation.

- Create `/api/chat` TanStack server route using the Lovable AI Gateway and `openai/gpt-5.5`.
- The assistant will use `streamText` + `toUIMessageStreamResponse`, understand the user's preferences, compare products, answer questions, and guide purchase decisions.
- Add a new route `/_authenticated/chat` that renders the conversation UI using AI Elements (`conversation`, `message`, `prompt-input`, `tool`).
- Persist the conversation history to the database (threads + messages per user) so the assistant remembers context across sessions.
- Wire the assistant to call the existing `searchLiveProducts` server function as a tool when the user asks for products, then show results inline.

### 2. Preference profile (Innovation + B2B/B2C value)

- Add a `profiles` table and a `preferences` table in the database.
- Capture shopping preferences (budget range, categories, brand loyalties, must-have features, environmental/sustainability priorities).
- Use the profile to seed the assistant's system prompt and to rank live results.
- Add a `/_authenticated/preferences` route for onboarding and later editing.

### 3. Subscription tiers + payments (Investment attractiveness)

- Enable Lovable payments (Stripe/Paddle) after running the recommendation tool.
- Add a paid "Pro" plan with benefits: unlimited AI assistant messages, price-drop alerts, unlimited tracked products, and multi-store comparison reports.
- Update the landing-page Pricing section to show free vs. Pro tiers.
- Gate Pro features in the UI and server functions.

### 4. B2B / API positioning (Investment attractiveness)

- Add a public `/api/public/v1/recommend` server route that returns product recommendations for a query (rate-limited, API-key gated).
- Add a "For retailers & partners" section on the landing page explaining the API and white-label opportunity.
- Create an API key management page under `/_authenticated/developer` where Pro users can rotate a key.
- Store API keys in the database with hashed values.

### 5. Landing page refresh (Portfolio value + Investor narrative)

- Rewrite the hero and features to emphasize: "one AI assistant that learns your taste, compares every store, and never lets you overpay".
- Add a "Why investors & partners care" section with a metrics grid referencing the scores (Market Demand 9, Scalability 9, B2C Potential 9, etc.).
- Add social proof and a clear CTA to the chat experience.

### 6. Search page polish (Innovation)

- Make the search page the default discovery hub, but add a floating "Ask ShopWise AI" button that opens the chat.
- Add comparison mode to the live results grid: select 2–3 products and see a comparison table.
- Improve empty/error states with AI-suggested next queries.

## Technical notes

- Use AI SDK for streaming chat, Lovable AI Gateway, and `DefaultChatTransport`.
- Use Supabase migrations for `profiles`, `preferences`, `threads`, `messages`, and `api_keys` tables.
- Keep all AI calls and secrets server-side. No client-side `LOVABLE_API_KEY` exposure.
- Follow `chat-agent-ui-contract` for thread persistence and `chat-ui-composition` for UI components.
- Verify the build, typecheck, and a chat end-to-end test before finishing.

## Outcomes

After this change, the app will have a differentiated, persistent AI assistant, a personalization layer, a clear Freemium/Pro revenue model, and a B2B API story — directly addressing the Innovation and Investment Attractiveness scores.
