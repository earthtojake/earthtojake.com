// POST /api/subscribe: adds an address to the sign-up list in D1.
//
// Write-only on purpose: there is no way to read the list through the site.
// New and already-listed addresses get the same answer, so the endpoint can't
// be used to check whether someone signed up.

const MAX_BODY_BYTES = 1024;
const MAX_EMAIL_LENGTH = 254;
const MAX_LOCAL_PART_LENGTH = 64;
const SITE = "earthtojake.com";
const SOURCES = new Set(["home", "footer", "nav"]);
// A local part without spaces or special characters, then a domain of
// dot-separated labels ending in a letters-only top-level domain.
const EMAIL_PATTERN =
  /^[^\s@"(),:;<>[\\\]]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

type D1Statement = {
  bind: (...values: unknown[]) => D1Statement;
  run: () => Promise<unknown>;
};

type RateLimiter = {
  limit: (options: { key: string }) => Promise<{ success: boolean }>;
};

export type SubscribeEnv = {
  SIGNUPS: { prepare: (query: string) => D1Statement };
  SUBSCRIBE_LIMITER: RateLimiter;
};

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const email = value.trim().toLowerCase();
  if (email.length === 0 || email.length > MAX_EMAIL_LENGTH) {
    return null;
  }

  const localPart = email.slice(0, email.lastIndexOf("@"));
  if (localPart.length > MAX_LOCAL_PART_LENGTH || email.includes("..")) {
    return null;
  }

  return EMAIL_PATTERN.test(email) ? email : null;
}

// The rate limiter is keyed by a hash of the client address, so the raw IP is
// never stored or handed on.
async function clientKey(request: Request): Promise<string> {
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`subscribe:${ip}`),
  );
  return Array.from(new Uint8Array(digest).slice(0, 16), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

// Reads at most MAX_BODY_BYTES, counting bytes as they arrive so a missing or
// false content-length can't get a bigger body through. Null means too large.
async function readBody(request: Request): Promise<string | null> {
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (declaredLength > MAX_BODY_BYTES) {
    return null;
  }
  if (!request.body) {
    return "";
  }

  const reader = request.body.getReader();
  const bytes = new Uint8Array(MAX_BODY_BYTES);
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    if (total + value.byteLength > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    bytes.set(value, total);
    total += value.byteLength;
  }

  return new TextDecoder().decode(bytes.subarray(0, total));
}

export async function handleSubscribe(
  request: Request,
  env: SubscribeEnv,
): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { allow: "POST" } });
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return json(415, { ok: false, error: "unsupported_media_type" });
  }

  const { success } = await env.SUBSCRIBE_LIMITER.limit({
    key: await clientKey(request),
  });
  if (!success) {
    return json(429, { ok: false, error: "rate_limited" });
  }

  const raw = await readBody(request);
  if (raw === null) {
    return json(413, { ok: false, error: "too_large" });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: "bad_request" });
  }
  if (!body || typeof body !== "object") {
    return json(400, { ok: false, error: "bad_request" });
  }

  const { email: rawEmail, source, hp } = body as Record<string, unknown>;

  // Honeypot: people never see this field, so anything in it is a bot. Answer
  // as if it worked and store nothing.
  if (hp !== undefined && hp !== "") {
    return json(200, { ok: true });
  }

  const email = normalizeEmail(rawEmail);
  if (!email) {
    return json(400, { ok: false, error: "invalid_email" });
  }

  if (typeof source !== "string" || !SOURCES.has(source)) {
    return json(400, { ok: false, error: "bad_request" });
  }

  // The first sign-up of an address keeps its site and spot.
  await env.SIGNUPS.prepare(
    "INSERT OR IGNORE INTO signups (email, created_at, site, source) VALUES (?, ?, ?, ?)",
  )
    .bind(email, Math.floor(Date.now() / 1000), SITE, source)
    .run();

  return json(200, { ok: true });
}
