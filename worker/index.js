// Cloudflare Worker in front of the static export in `out/`.
// Handles the redirects the static files can't express, then serves assets.

const CANONICAL_HOST = "www.earthtojake.com";
const APEX_HOST = "earthtojake.com";

const REDIRECTS = {
  "/random": "/funfacts",
};

export default {
  /**
   * @param {Request} request
   * @param {{ ASSETS: { fetch: (request: Request) => Promise<Response> } }} env
   */
  async fetch(request, env) {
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

    const target = REDIRECTS[url.pathname.replace(/\/+$/, "")];
    if (target) {
      return new Response(null, { status: 307, headers: { location: target } });
    }

    return env.ASSETS.fetch(request);
  },
};
