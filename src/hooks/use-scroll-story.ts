import { useEffect, useRef, useState, type RefObject } from "react";

// Scroll storytelling runs only where it reads well: wide, tall-enough screens with motion allowed.
// Everywhere else the page falls back to its static layout.
export const STORY_MOTION_QUERY =
  "(min-width: 821px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)";

export function useStoryMotion(): boolean {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(STORY_MOTION_QUERY);
    const update = () => setEnabled(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return enabled;
}

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

type ProgressHandler = (name: string, pin: number) => void;

/**
 * One rAF loop that turns scroll position into CSS custom properties; CSS does the rest with
 * transform / opacity / clip-path, so React never re-renders per frame.
 *
 * `[data-scroll]` elements receive:
 *   --pin   0→1 while the element is pinned (top at viewport top → bottom at viewport bottom)
 *   --enter 0→1 as its top travels from the viewport bottom to the viewport top
 *   --seen  0→1 until its bottom edge reaches the viewport bottom (fully scrolled into view)
 *   --view  0→1 over its whole pass (top at viewport bottom → bottom at viewport top)
 * `[data-stick]` elements (sticky panels that later sections slide over) receive:
 *   --stick-top  how far up they must sit so their bottom edge pins to the viewport bottom
 *   --cover      0→1 as the next section slides up over them
 */
export function useScrollStory(
  rootRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  onProgress?: ProgressHandler,
) {
  const handlerRef = useRef(onProgress);
  useEffect(() => {
    handlerRef.current = onProgress;
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled) return;

    const tracked = Array.from(root.querySelectorAll<HTMLElement>("[data-scroll]"));
    const stickies = Array.from(root.querySelectorAll<HTMLElement>("[data-stick]"));
    const written = new Map<HTMLElement, Map<string, string>>();
    let viewport = window.innerHeight;
    let frame = 0;

    const set = (el: HTMLElement, prop: string, value: string) => {
      let props = written.get(el);
      if (!props) {
        props = new Map();
        written.set(el, props);
      }
      if (props.get(prop) === value) return;
      props.set(prop, value);
      el.style.setProperty(prop, value);
    };

    const measure = () => {
      viewport = window.innerHeight;
      for (const el of stickies) {
        set(el, "--stick-top", `${Math.min(0, viewport - el.offsetHeight)}px`);
      }
    };

    const update = () => {
      frame = 0;
      for (const el of tracked) {
        const rect = el.getBoundingClientRect();
        const pin = clamp01(-rect.top / Math.max(1, rect.height - viewport));
        const enter = clamp01((viewport - rect.top) / viewport);
        set(el, "--pin", pin.toFixed(4));
        set(el, "--enter", enter.toFixed(4));
        set(el, "--seen", clamp01((viewport - rect.top) / Math.max(1, rect.height)).toFixed(4));
        set(el, "--view", clamp01((viewport - rect.top) / (viewport + rect.height)).toFixed(4));
        const name = el.dataset["scroll"];
        if (name) handlerRef.current?.(name, pin);
      }
      for (const el of stickies) {
        const next = el.nextElementSibling;
        const cover = next ? clamp01((viewport - next.getBoundingClientRect().top) / viewport) : 0;
        set(el, "--cover", cover.toFixed(4));
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      schedule();
    };

    measure();
    update();

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    const observer = new ResizeObserver(onResize);
    for (const el of stickies) observer.observe(el);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      observer.disconnect();
      for (const [el, props] of written) {
        for (const prop of props.keys()) el.style.removeProperty(prop);
      }
    };
  }, [rootRef, enabled]);
}

type Tone = "light" | "dark";

/** Reads a computed CSS color and says whether it is dark or light; null when mostly transparent. */
function toneOf(color: string): Tone | null {
  const match = /^([a-z]+)\((.*)\)$/.exec(color.trim());
  if (!match) return null;
  const fn = match[1] ?? "";
  const parts = (match[2] ?? "")
    .replace(/,/g, " ")
    .replace("/", " / ")
    .split(/\s+/)
    .filter(Boolean);
  const num = (value: string | undefined) =>
    value === undefined ? NaN : value.endsWith("%") ? parseFloat(value) / 100 : parseFloat(value);
  const slash = parts.indexOf("/");
  let alpha = 1;
  if (slash >= 0) alpha = num(parts[slash + 1]);
  else if (fn === "rgba" && parts.length === 4) alpha = num(parts[3]);
  if (!(alpha >= 0.5)) return null;

  if (fn === "oklch" || fn === "oklab" || fn === "lab" || fn === "lch") {
    const lightness = num(parts[0]);
    const scaled = fn === "lab" || fn === "lch" ? lightness / 100 : lightness;
    return scaled < 0.6 ? "dark" : "light";
  }
  const channels =
    fn === "color" ? parts.slice(1, 4).map(num) : parts.slice(0, 3).map((p) => num(p) / 255);
  const [r = 1, g = 1, b = 1] = channels;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.4 ? "dark" : "light";
}

/**
 * Keeps the fixed header legible: marks it `is-scrolled` once the page moves, and sets
 * `data-tone` from whatever section is painted underneath it (light or dark).
 */
export function useHeaderTone(barRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      bar.classList.toggle("is-scrolled", window.scrollY > 16);
      // Sample three points across the bar so one dark card under the header doesn't flip it.
      let darkVotes = 0;
      for (const fraction of [0.2, 0.5, 0.8]) {
        const stack = document.elementsFromPoint(
          window.innerWidth * fraction,
          bar.offsetHeight / 2,
        );
        for (const el of stack) {
          if (bar.contains(el)) continue;
          const found = toneOf(getComputedStyle(el).backgroundColor);
          if (found) {
            if (found === "dark") darkVotes += 1;
            break;
          }
        }
      }
      const tone: Tone = darkVotes >= 2 ? "dark" : "light";
      if (bar.dataset["tone"] !== tone) bar.dataset["tone"] = tone;
    };
    // Read one frame later, after the scroll engine has written this frame's section colours.
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => (frame = requestAnimationFrame(update)));
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [barRef]);
}

/**
 * Time-based section animations (interfaces that build on their own) wait until their section is
 * actually on screen: `[data-reveal]` elements get `data-inview` once 30% visible. Uses data
 * attributes, not classes, so React re-renders never strip them.
 */
export function useRevealOnView(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return;
    root.setAttribute("data-reveal-ready", "");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-inview", "");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.3 },
    );
    root.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [rootRef]);
}
