// Cloudflare Worker in front of the static export in `out/`.
// Handles the redirects the static files can't express and the email
// sign-up endpoint, then serves assets.

import { handleSubscribe, type SubscribeEnv } from "./subscribe";

const CANONICAL_HOST = "www.earthtojake.com";
const APEX_HOST = "earthtojake.com";

const REDIRECTS: Record<string, string> = {
  "/random": "/funfacts",
};

type Env = SubscribeEnv & {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.hostname === APEX_HOST) {
      url.hostname = CANONICAL_HOST;
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }

    if (url.protocol === "http:" && url.hostname === CANONICAL_HOST) {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === "/api/subscribe") {
      return handleSubscribe(request, env);
    }

    const target = REDIRECTS[url.pathname.replace(/\/+$/, "")];
    if (target) {
      return new Response(null, { status: 307, headers: { location: target } });
    }

    return env.ASSETS.fetch(request);
  },
};
