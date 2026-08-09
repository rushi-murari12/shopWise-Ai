import { auth, defineMcp } from "@lovable.dev/mcp-js";
import whoamiTool from "./tools/whoami";
import recommendProductsTool from "./tools/recommend-products";

// The OAuth issuer MUST be the direct Supabase host, not the .lovable.cloud proxy.
// Read the project ref via VITE_SUPABASE_PROJECT_ID (Vite inlines it at build time).
const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "shopora-mcp",
  title: "Shopora",
  version: "0.1.0",
  instructions:
    "AI shopping assistant tools. Use `whoami` to identify the signed-in user, and `recommend_products` to search a small demo catalog with an optional budget.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [whoamiTool, recommendProductsTool],
});
