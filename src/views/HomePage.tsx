import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import arrowSingleDownDrawingPreset from "../components/drawings/arrow-down.json";
import heroEarthToDrawingPreset from "../components/drawings/earth-to.json";
import scrollForBuildsDrawingPreset from "../components/drawings/scroll-for-builds.json";
import worldInHandV3HandFillDrawingPreset from "../components/drawings/world-in-hand-hand-fill.json";
import worldInHandV3LandFillADrawingPreset from "../components/drawings/world-in-hand-land-fill-a.json";
import worldInHandV3LandFillBDrawingPreset from "../components/drawings/world-in-hand-land-fill-b.json";
import worldInHandV3OceanFillDrawingPreset from "../components/drawings/world-in-hand-ocean-fill.json";
import worldInHandV3OutlineDrawingPreset from "../components/drawings/world-in-hand-outline.json";
import {
  WHITEBOARD_MARKER_OPTIONS,
  Whiteboard,
  estimateWhiteboardPresetIntroDurationMs,
  type WhiteboardDrawingData,
  type WhiteboardPresetConfig,
} from "../components/Whiteboard";
import { ContentSlides } from "../components/ContentSlides";
import { HeroSlide } from "../components/HeroSlide";
import {
  OPEN_SIGNUP_EVENT,
  SIGNUP_ANCHOR_ID,
  SignupForm,
} from "../components/SignupForm";
import {
  getInitialSelectedMarkerId,
  WhiteboardMarkerTray,
} from "../components/WhiteboardMarkerTray";
import { BouncingFunFacts } from "../components/BouncingFunFacts";
import { ResponsiveViewportContainer } from "../components/ResponsiveViewportContainer";
import { ViewportContainer } from "../components/ViewportContainer";
import {
  REQUEST_SKIP_REVEAL_EVENT,
  type RequestSkipRevealDetail,
} from "../reveal/skipRevealEvents";
import { scaleRevealCadenceMs } from "../reveal/timing";

const rowRevealUnderlineDelayMs = 0;
const buildUnderlineRevealDurationMs = 520;
const buildUnderlineColor = "var(--color-red-500)";
const heroInterRowRevealDelayMs = 500;
const heroRowRevealDurationMs = buildUnderlineRevealDurationMs;
const heroRowRevealCadenceMs = scaleRevealCadenceMs(
  heroRowRevealDurationMs + heroInterRowRevealDelayMs,
);
const heroFirstRowRevealStartMs = 0;
const heroProjectsRevealStartMs =
  heroFirstRowRevealStartMs + heroRowRevealCadenceMs;
const heroContactsRevealStartMs =
  heroProjectsRevealStartMs + heroRowRevealCadenceMs;
const heroContactsRevealEndMs =
  heroContactsRevealStartMs + heroRowRevealDurationMs;
const firstSlideAutoRevealDurationMs =
  heroContactsRevealEndMs + scaleRevealCadenceMs(320);
const heroAutoRevealDelayAfterIntroMs = scaleRevealCadenceMs(250);
const heroIntroPreset: WhiteboardPresetConfig = {
  id: "hero-signature",
  data: heroEarthToDrawingPreset as WhiteboardDrawingData,
  fillColor: "var(--color-black)",
  strokeOptions: {
    desktop: {
      size: 3.375,
      thinning: 0,
      smoothing: 0.66,
      streamline: 0.36,
      simulatePressure: false,
      start: { cap: true, taper: 0 },
      end: { cap: true, taper: 0 },
    },
    mobile: {
      size: 2.64375,
      thinning: 0,
      smoothing: 0.66,
      streamline: 0.36,
      simulatePressure: false,
      start: { cap: true, taper: 0 },
      end: { cap: true, taper: 0 },
    },
  },
  placement: {
    yPct: { desktop: 7.5, mobile: 10 },
    heightPct: { desktop: 2.5, mobile: 2 },
  },
  timing: {
    pointDurationMs: 0.55,
    minDurationMs: 475,
    maxDurationMs: 1100,
    easeRampRatio: 0.06,
    delayMs: 0,
    playOnce: true,
  },
};
const estimatedPresetIntroDurationMs =
  estimateWhiteboardPresetIntroDurationMs(heroIntroPreset);
const heroAutoRevealDelayMs =
  estimatedPresetIntroDurationMs + heroAutoRevealDelayAfterIntroMs;
const heroFinalRevealStartDelayMs =
  heroAutoRevealDelayMs + heroContactsRevealStartMs;
const heroWhiteboardPresets: WhiteboardPresetConfig[] = [
  heroIntroPreset,
  {
    id: "hero-world-in-hand-fill-skin",
    data: worldInHandV3HandFillDrawingPreset as WhiteboardDrawingData,
    fillColor: "var(--color-orange-200)",
    fillOpacity: 0.82,
    strokeOptions: {
      desktop: {
        size: 6.2,
        thinning: 0,
        smoothing: 0.58,
        streamline: 0.3,
        simulatePressure: false,
        start: { cap: true, taper: 0 },
        end: { cap: true, taper: 0 },
      },
      mobile: {
        size: 6.9,
        thinning: 0,
        smoothing: 0.58,
        streamline: 0.3,
        simulatePressure: false,
        start: { cap: true, taper: 0 },
        end: { cap: true, taper: 0 },
      },
    },
    placement: {
      yPct: { desktop: 55, mobile: 50 },
      heightPct: { desktop: 30, mobile: 35 },
    },
    timing: {
      pointDurationMs: 0.16,
      minDurationMs: 900,
      maxDurationMs: 2000,
      easeRampRatio: 0.06,
      delayMs: heroFinalRevealStartDelayMs,
      playOnce: true,
    },
  },
  {
    id: "hero-world-in-hand-fill-ocean",
    data: worldInHandV3OceanFillDrawingPreset as WhiteboardDrawingData,
    fillColor: "var(--color-blue-500)",
    fillOpacity: 0.52,
    strokeOptions: {
      desktop: {
        size: 5.7,
        thinning: 0,
        smoothing: 0.58,
        streamline: 0.3,
        simulatePressure: false,
        start: { cap: true, taper: 0 },
        end: { cap: true, taper: 0 },
      },
      mobile: {
        size: 6.3,
        thinning: 0,
        smoothing: 0.58,
        streamline: 0.3,
        simulatePressure: false,
        start: { cap: true, taper: 0 },
        end: { cap: true, taper: 0 },
      },
    },
    placement: {
      yPct: { desktop: 55, mobile: 50 },
      heightPct: { desktop: 30, mobile: 35 },
    },
    timing: {
      pointDurationMs: 0.16,
      minDurationMs: 900,
      maxDurationMs: 1800,
      easeRampRatio: 0.06,
      delayMs: heroFinalRevealStartDelayMs + scaleRevealCadenceMs(140),
      playOnce: true,
    },
  },
  {
    id: "hero-world-in-hand-fill-land-a",
    data: worldInHandV3LandFillADrawingPreset as WhiteboardDrawingData,
    fillColor: "var(--color-green-500)",
    fillOpacity: 0.98,
    strokeOptions: {
      desktop: {
        size: 6.7,
        thinning: 0,
        smoothing: 0.58,
        streamline: 0.3,
        simulatePressure: false,
        start: { cap: true, taper: 0 },
        end: { cap: true, taper: 0 },
      },
      mobile: {
        size: 7.4,
        thinning: 0,
        smoothing: 0.58,
        streamline: 0.3,
        simulatePressure: false,
        start: { cap: true, taper: 0 },
        end: { cap: true, taper: 0 },
      },
    },
    placement: {
      yPct: { desktop: 55, mobile: 50 },
      heightPct: { desktop: 30, mobile: 35 },
    },
    timing: {
      pointDurationMs: 0.14,
      minDurationMs: 900,
      maxDurationMs: 1900,
      easeRampRatio: 0.06,
      delayMs: heroFinalRevealStartDelayMs + scaleRevealCadenceMs(300),
      playOnce: true,
    },
  },
  {
    id: "hero-world-in-hand-fill-land-b",
    data: worldInHandV3LandFillBDrawingPreset as WhiteboardDrawingData,
    fillColor: "var(--color-green-500)",
    fillOpacity: 0.9,
    strokeOptions: {
      desktop: {
        size: 6.1,
        thinning: 0,
        smoothing: 0.58,
        streamline: 0.3,
        simulatePressure: false,
        start: { cap: true, taper: 0 },
        end: { cap: true, taper: 0 },
      },
      mobile: {
        size: 6.8,
        thinning: 0,
        smoothing: 0.58,
        streamline: 0.3,
        simulatePressure: false,
        start: { cap: true, taper: 0 },
        end: { cap: true, taper: 0 },
      },
    },
    placement: {
      yPct: { desktop: 55, mobile: 50 },
      heightPct: { desktop: 30, mobile: 35 },
    },
    timing: {
      pointDurationMs: 0.14,
      minDurationMs: 900,
      maxDurationMs: 1900,
      easeRampRatio: 0.06,
      delayMs: heroFinalRevealStartDelayMs + scaleRevealCadenceMs(460),
      playOnce: true,
    },
  },
  {
    id: "hero-world-in-hand-outline",
    data: worldInHandV3OutlineDrawingPreset as WhiteboardDrawingData,
    fillColor: "var(--color-slate-900)",
    strokeOptions: {
      desktop: {
        size: 3.9,
        thinning: 0,
        smoothing: 0.58,
        streamline: 0.3,
        simulatePressure: false,
        start: { cap: true, taper: 0 },
        end: { cap: true, taper: 0 },
      },
      mobile: {
        size: 4.35,
        thinning: 0,
        smoothing: 0.58,
        streamline: 0.3,
        simulatePressure: false,
        start: { cap: true, taper: 0 },
        end: { cap: true, taper: 0 },
      },
    },
    placement: {
      yPct: { desktop: 55, mobile: 50 },
      heightPct: { desktop: 30, mobile: 35 },
    },
    timing: {
      pointDurationMs: 0.22,
      minDurationMs: 1100,
      maxDurationMs: 3000,
      easeRampRatio: 0.06,
      delayMs: heroFinalRevealStartDelayMs + scaleRevealCadenceMs(620),
      playOnce: true,
    },
  },
];
const heroScrollPromptPresetDelayMs = heroFinalRevealStartDelayMs;
const heroWhiteboardScrollPromptPresets: WhiteboardPresetConfig[] = [
  {
    id: "hero-scroll-journey-text",
    data: scrollForBuildsDrawingPreset as WhiteboardDrawingData,
    fillColor: "var(--color-slate-900)",
    strokeOptions: {
      desktop: {
        size: 2.1,
        thinning: 0,
        smoothing: 0.58,
        streamline: 0.3,
        simulatePressure: false,
        start: { cap: true, taper: 0 },
        end: { cap: true, taper: 0 },
      },
      mobile: {
        size: 2.6,
        thinning: 0,
        smoothing: 0.58,
        streamline: 0.3,
        simulatePressure: false,
        start: { cap: true, taper: 0 },
        end: { cap: true, taper: 0 },
      },
    },
    placement: {
      yPct: { desktop: 95, mobile: 92.5 },
      heightPct: { desktop: 1.5, mobile: 1.5 },
    },
    timing: {
      pointDurationMs: 0.18,
      minDurationMs: 320,
      maxDurationMs: 320,
      easeRampRatio: 0.06,
      delayMs: heroScrollPromptPresetDelayMs,
      playOnce: true,
    },
  },
  {
    id: "hero-scroll-journey-arrow",
    data: arrowSingleDownDrawingPreset as WhiteboardDrawingData,
    fillColor: "var(--color-slate-900)",
    strokeOptions: {
      desktop: {
        size: 2.1,
        thinning: 0,
        smoothing: 0.58,
        streamline: 0.3,
        simulatePressure: false,
        start: { cap: true, taper: 0 },
        end: { cap: true, taper: 0 },
      },
      mobile: {
        size: 2.5,
        thinning: 0,
        smoothing: 0.58,
        streamline: 0.3,
        simulatePressure: false,
        start: { cap: true, taper: 0 },
        end: { cap: true, taper: 0 },
      },
    },
    placement: {
      yPct: { desktop: 98.37, mobile: 97 },
      heightPct: { desktop: 1.26, mobile: 1.26 },
    },
    timing: {
      pointDurationMs: 0.18,
      minDurationMs: 220,
      maxDurationMs: 220,
      easeRampRatio: 0.06,
      delayMs: heroScrollPromptPresetDelayMs,
      playOnce: true,
    },
  },
];
const heroWhiteboardAllPresets: WhiteboardPresetConfig[] = [
  ...heroWhiteboardPresets,
  ...heroWhiteboardScrollPromptPresets,
];
const heroRevealSequenceDurationMs = Math.max(
  firstSlideAutoRevealDurationMs,
  ...heroWhiteboardAllPresets.map((preset) =>
    estimateWhiteboardPresetIntroDurationMs(preset),
  ),
);
const heroSlideAnchorId = "hero";
const homeRevealPlayedStorageKey = "earthtojake.homeRevealPlayed";
const revealDisabledQueryParamValues = new Set([
  "0",
  "false",
  "no",
  "off",
]);

function isHomeRevealDisabledByQuery(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const revealParam = new URLSearchParams(window.location.search).get("reveal");
  if (revealParam === null) {
    return false;
  }

  return revealDisabledQueryParamValues.has(
    revealParam.trim().toLowerCase(),
  );
}

function shouldForceInstantHomeReveal(disableRevealAnimations = false): boolean {
  return disableRevealAnimations || isHomeRevealDisabledByQuery();
}

function hasHomeRevealPlayed(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return window.sessionStorage.getItem(homeRevealPlayedStorageKey) === "true";
  } catch {
    return false;
  }
}

function markHomeRevealPlayed(): void {
  try {
    window.sessionStorage.setItem(homeRevealPlayedStorageKey, "true");
  } catch {
    // Storage can be unavailable in private browsing or strict privacy modes.
  }
}

type HomePageProps = {
  disableRevealAnimations?: boolean;
};

// Room left between the last slide's photos and the sign-up footer.
const signupFooterGapPx = 32;
// How long after the nav link is followed the footer stays the scroll target.
const signupScrollTargetMs = 2500;

// The sign-up footer follows the last slide, which is a full screen tall; on a
// phone its photos end well above the slide's bottom. Pull the footer up over
// that empty space, and report whether it is on screen (the marker tray hides
// then: the footer is no whiteboard).
//
// The photos lay out only once their slide is on screen, so the pull changes
// while someone scrolls there. When the footer is where they're headed (the nav
// link) or they're already at the bottom, keep it in view as it moves.
function useSignupFooter(footerRef: { current: HTMLElement | null }): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) {
      return;
    }

    const sections = document.querySelectorAll<HTMLElement>("main section[id]");
    const lastSection = sections[sections.length - 1];
    let album: HTMLElement | null = null;
    let scrollTargetUntil = 0;
    const resizeObserver = new ResizeObserver(() => syncGap());

    function syncGap() {
      if (!footer) {
        return;
      }
      const nextAlbum =
        lastSection?.querySelector<HTMLElement>(".react-photo-album") ?? null;
      if (nextAlbum !== album) {
        album = nextAlbum;
        if (album) {
          resizeObserver.observe(album);
        }
      }

      let marginTop = "";
      if (lastSection && album) {
        const slack =
          lastSection.getBoundingClientRect().bottom -
          album.getBoundingClientRect().bottom -
          signupFooterGapPx;
        marginTop = slack > 0 ? `-${Math.round(slack)}px` : "";
      }
      if (footer.style.marginTop === marginTop) {
        return;
      }

      const root = document.documentElement;
      const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 4;
      footer.style.marginTop = marginTop;
      if (performance.now() < scrollTargetUntil) {
        footer.scrollIntoView({ behavior: "smooth" });
      } else if (atBottom) {
        window.scrollTo({ top: root.scrollHeight });
      }
    }

    const handleOpen = () => {
      scrollTargetUntil = performance.now() + signupScrollTargetMs;
    };

    if (lastSection) {
      resizeObserver.observe(lastSection);
    }
    window.addEventListener("resize", syncGap);
    window.addEventListener(OPEN_SIGNUP_EVENT, handleOpen);
    syncGap();

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      setInView(Boolean(entry?.isIntersecting));
    });
    intersectionObserver.observe(footer);

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("resize", syncGap);
      window.removeEventListener(OPEN_SIGNUP_EVENT, handleOpen);
    };
  }, [footerRef]);

  return inView;
}

export function HomePage({
  disableRevealAnimations = false,
}: HomePageProps) {
  const [skipHomeRevealOnMount, setSkipHomeRevealOnMount] = useState(
    disableRevealAnimations,
  );
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(
    getInitialSelectedMarkerId,
  );
  const [heroSkipRevealDelay, setHeroSkipRevealDelay] = useState(
    skipHomeRevealOnMount,
  );
  const [heroRevealInProgress, setHeroRevealInProgress] = useState(
    !skipHomeRevealOnMount,
  );
  const selectedMarkerColor =
    WHITEBOARD_MARKER_OPTIONS.find((marker) => marker.id === selectedMarkerId)
      ?.color ?? null;

  useEffect(() => {
    if (shouldForceInstantHomeReveal(disableRevealAnimations)) {
      setSkipHomeRevealOnMount(true);
      setHeroSkipRevealDelay(true);
      setHeroRevealInProgress(false);
      return;
    }

    if (!hasHomeRevealPlayed()) {
      markHomeRevealPlayed();
      return;
    }

    setSkipHomeRevealOnMount(true);
    setHeroSkipRevealDelay(true);
    setHeroRevealInProgress(false);
  }, [disableRevealAnimations]);

  useEffect(() => {
    if (heroSkipRevealDelay || heroRevealSequenceDurationMs <= 0) {
      setHeroRevealInProgress(false);
      return;
    }

    setHeroRevealInProgress(true);
    const timeoutId = window.setTimeout(() => {
      setHeroRevealInProgress(false);
    }, heroRevealSequenceDurationMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [heroSkipRevealDelay]);

  useEffect(() => {
    const handleSkipRevealRequest = (rawEvent: Event) => {
      const event = rawEvent as CustomEvent<RequestSkipRevealDetail>;
      const detail = event.detail;
      if (!detail || detail.anchorId !== heroSlideAnchorId) {
        return;
      }

      if (!heroRevealInProgress || heroSkipRevealDelay) {
        return;
      }

      setHeroSkipRevealDelay(true);
      detail.handled = true;
    };

    window.addEventListener(REQUEST_SKIP_REVEAL_EVENT, handleSkipRevealRequest);
    return () => {
      window.removeEventListener(
        REQUEST_SKIP_REVEAL_EVENT,
        handleSkipRevealRequest,
      );
    };
  }, [heroRevealInProgress, heroSkipRevealDelay]);

  useEffect(() => {
    if (heroSkipRevealDelay) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      return;
    }

    let frame = 0;
    let observer: IntersectionObserver | null = null;

    const observeNextSlide = () => {
      const nextSlide = document.getElementById("encounter");
      if (!nextSlide) {
        frame = window.requestAnimationFrame(observeNextSlide);
        return;
      }

      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting || entry.intersectionRatio < 0.3) {
            return;
          }

          setHeroSkipRevealDelay(true);
          observer?.disconnect();
        },
        {
          threshold: [0, 0.3, 1],
        },
      );

      observer.observe(nextSlide);
    };

    observeNextSlide();

    return () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
      observer?.disconnect();
    };
  }, [heroSkipRevealDelay]);

  const signupFooterRef = useRef<HTMLElement | null>(null);
  const signupFooterInView = useSignupFooter(signupFooterRef);

  return (
    <main className="relative w-full select-none">
      <div className="relative z-[1]">
        <WhiteboardMarkerTray
          selectedMarketId={selectedMarkerId}
          setSelectedMarketId={setSelectedMarkerId}
          hidden={signupFooterInView}
        />

        <ViewportContainer stackOrder={0}>
          <div className="relative h-full w-full">
            <ResponsiveViewportContainer>
              <Whiteboard
                className="h-full min-h-full w-full"
                instantReveal={skipHomeRevealOnMount}
                presets={heroWhiteboardAllPresets}
                skipRevealDelay={heroSkipRevealDelay}
                selectedMarkerColor={selectedMarkerColor}
                selectedToolId={selectedMarkerId}
              >
                <div
                  className="relative h-full w-full"
                  onPointerDown={() => {
                    if (!heroSkipRevealDelay) {
                      setHeroSkipRevealDelay(true);
                    }
                  }}
                >
                  <HeroSlide
                    id={heroSlideAnchorId}
                    instantReveal={skipHomeRevealOnMount}
                    revealed={true}
                    skipRevealDelay={heroSkipRevealDelay}
                  />
                </div>
              </Whiteboard>
            </ResponsiveViewportContainer>
            <BouncingFunFacts skipRevealDelay={heroSkipRevealDelay} />
            <nav
              className="absolute right-[var(--site-page-padding-inline)] top-[var(--site-page-padding-inline)] z-[2] flex items-center gap-6 px-4 py-2 text-xs text-slate-500"
              aria-label="site navigation"
            >
              <Link
                href="/photos"
                className="no-underline transition-colors hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
              >
                photos
              </Link>
              <Link
                href="/projects"
                className="no-underline transition-colors hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
              >
                projects
              </Link>
              <a
                href={`#${SIGNUP_ANCHOR_ID}`}
                onClick={() => window.dispatchEvent(new Event(OPEN_SIGNUP_EVENT))}
                className="no-underline transition-colors hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
              >
                newsletter
              </a>
            </nav>
          </div>
        </ViewportContainer>

        <ContentSlides
          skipRevealOnMount={skipHomeRevealOnMount}
          selectedMarkerColor={selectedMarkerColor}
          selectedToolId={selectedMarkerId}
        />

        <footer
          ref={signupFooterRef}
          id={SIGNUP_ANCHOR_ID}
          className="relative z-[20] scroll-mt-8 select-text border-t border-slate-300 bg-white px-[var(--site-page-padding-inline)] py-[clamp(3rem,8vw,5.5rem)]"
        >
          <SignupForm source="home" variant="section" />
        </footer>
      </div>
    </main>
  );
}
