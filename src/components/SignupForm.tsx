"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

// Where the form sits, stored with each sign-up so the spots can be told apart.
// "nav" is a sign-up on the home page after following the nav's link to it.
// Must match the list in worker/subscribe.ts.
type SignupSource = "home" | "footer" | "nav";

type SignupFormProps = {
  source: Exclude<SignupSource, "nav">;
  variant: "section" | "footer";
};

// The home page's sign-up block, the nav link's target.
export const SIGNUP_ANCHOR_ID = "newsletter";
// Sent by the nav link: the home page's form takes focus and counts what
// follows as a sign-up from the nav.
export const OPEN_SIGNUP_EVENT = "earthtojake:open-signup";

type Status = "idle" | "sending" | "joined" | "error";

const joinedStorageKey = "earthtojake:signed-up";

const errorMessages: Record<string, string> = {
  invalid_email: "that email doesn't look right.",
  rate_limited: "too many tries. wait a minute and try again.",
};
const fallbackErrorMessage = "something went wrong. try again?";

function readJoined(): boolean {
  try {
    return window.localStorage.getItem(joinedStorageKey) === "1";
  } catch {
    return false;
  }
}

function rememberJoined() {
  try {
    window.localStorage.setItem(joinedStorageKey, "1");
  } catch {
    // Private mode or storage turned off: the form just shows again next time.
  }
}

export function SignupForm({ source, variant }: SignupFormProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [fromNav, setFromNav] = useState(false);
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (readJoined()) {
      setStatus("joined");
    }
  }, []);

  useEffect(() => {
    if (variant !== "section") {
      return;
    }

    // The page scrolls to the block on its own (smoothly, for in-page links);
    // focus without a second jump.
    const handleOpen = () => {
      setFromNav(true);
      inputRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener(OPEN_SIGNUP_EVENT, handleOpen);
    return () => {
      window.removeEventListener(OPEN_SIGNUP_EVENT, handleOpen);
    };
  }, [variant]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") {
      return;
    }

    setStatus("sending");
    setErrorMessage("");
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          source: fromNav ? "nav" : source,
          hp: honeypot,
        }),
      });
      const result = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (response.ok && result?.ok) {
        rememberJoined();
        setStatus("joined");
        return;
      }

      setErrorMessage(
        (result?.error && errorMessages[result.error]) || fallbackErrorMessage,
      );
      setStatus("error");
    } catch {
      setErrorMessage(fallbackErrorMessage);
      setStatus("error");
    }
  };

  const isSection = variant === "section";
  const headingClassName = isSection
    ? "m-0 text-balance text-base font-semibold text-black md:text-lg"
    : "m-0 text-sm font-semibold text-black";

  return (
    <div
      className={
        isSection
          ? "mx-auto flex w-full max-w-md flex-col items-center gap-3 text-center"
          : "flex w-full max-w-md flex-col gap-2"
      }
    >
      <h2 className={headingClassName}>get an email when i make something new</h2>

      {status === "joined" ? (
        <p className="m-0 text-sm text-black" role="status">
          you&apos;re on the list <span aria-hidden="true">✓</span>
        </p>
      ) : (
        <form
          className="flex w-full flex-col gap-2"
          onSubmit={handleSubmit}
        >
          <div className="flex w-full gap-2">
            <label htmlFor={inputId} className="sr-only">
              email address
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="email"
              name="email"
              required
              maxLength={254}
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={status === "sending"}
              className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-black md:text-sm placeholder:text-slate-400 focus:border-black focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              className="shrink-0 cursor-pointer rounded-md bg-black px-4 py-2 text-sm text-white transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-60"
            >
              {status === "sending" ? "joining…" : "sign up"}
            </button>
          </div>

          {/* Honeypot for bots: hidden from people and screen readers. */}
          <div
            aria-hidden="true"
            className="absolute -left-[10000px] h-px w-px overflow-hidden"
          >
            <label>
              leave this empty
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(event) => setHoneypot(event.target.value)}
              />
            </label>
          </div>

          <p
            className={`m-0 text-xs ${status === "error" ? "text-red-600" : "text-slate-500"}`}
            role="status"
            aria-live="polite"
          >
            {status === "error"
              ? errorMessage
              : "no spam. only news about new things i make."}
          </p>
        </form>
      )}
    </div>
  );
}
