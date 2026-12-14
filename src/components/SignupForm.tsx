"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

// Where the form sits, sent with each sign-up so the spots can be told apart:
// the home page's closing block, the other pages' footer, or the dialog the
// home page's nav opens.
type SignupSource = "home" | "footer" | "nav";

const subscribeUrl = "https://api.earthtojake.com/subscribe";

type SignupFormProps = {
  source: SignupSource;
  variant: "section" | "footer" | "dialog";
  // The heading's id, for a dialog that names itself after it.
  headingId?: string;
  // Take focus once mounted: the field, or the confirmation after a sign-up.
  focusOnMount?: boolean;
};

// The home page's sign-up block, so /#newsletter lands on it.
export const SIGNUP_ANCHOR_ID = "newsletter";
// Sent when someone joins, so every form on the page shows it.
const joinedEvent = "earthtojake:signed-up";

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
  window.dispatchEvent(new Event(joinedEvent));
}

export function SignupForm({
  source,
  variant,
  headingId,
  focusOnMount = false,
}: SignupFormProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const joinedRef = useRef<HTMLParagraphElement | null>(null);
  const didFocusRef = useRef(false);
  const [checkedJoined, setCheckedJoined] = useState(false);
  const [justJoined, setJustJoined] = useState(false);
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (readJoined()) {
      setStatus("joined");
    }
    setCheckedJoined(true);
  }, []);

  useEffect(() => {
    if (!focusOnMount || !checkedJoined || didFocusRef.current) {
      return;
    }
    didFocusRef.current = true;
    (status === "joined" ? joinedRef.current : inputRef.current)?.focus();
  }, [focusOnMount, checkedJoined, status]);

  useEffect(() => {
    const handleJoined = () => setStatus("joined");
    window.addEventListener(joinedEvent, handleJoined);
    return () => {
      window.removeEventListener(joinedEvent, handleJoined);
    };
  }, []);

  // The field that had focus is gone once someone joins; inside a dialog, keep
  // focus there by moving it to the confirmation.
  useEffect(() => {
    if (justJoined && variant === "dialog") {
      joinedRef.current?.focus();
    }
  }, [justJoined, variant]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") {
      return;
    }

    setStatus("sending");
    setErrorMessage("");
    try {
      const response = await fetch(subscribeUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          source,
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
        setJustJoined(true);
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

  const headingClassName = {
    section: "m-0 text-balance text-base font-semibold text-black md:text-lg",
    footer: "m-0 text-sm font-semibold text-black",
    // Leaves room for the dialog's close button.
    dialog: "m-0 pr-8 text-base font-semibold text-black md:text-lg",
  }[variant];
  const rootClassName = {
    section: "mx-auto flex w-full max-w-md flex-col items-center gap-3 text-center",
    footer: "flex w-full max-w-md flex-col gap-2",
    dialog: "flex w-full flex-col gap-3",
  }[variant];

  return (
    <div className={rootClassName}>
      <h2 id={headingId} className={headingClassName}>
        get an email when i make something new
      </h2>

      {status === "joined" ? (
        <p
          ref={joinedRef}
          tabIndex={-1}
          className="m-0 text-sm text-black outline-none"
          role="status"
        >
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
