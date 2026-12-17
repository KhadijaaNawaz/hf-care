import { useEffect, useRef } from "react";

type LottiePlayerProps = {
  /** Path of a Lottie JSON file served from /public. */
  src: string;
  label: string;
  className?: string;
};

/**
 * Lightweight Lottie player: loads lottie-web's SVG-only build on the client, plays only while
 * on screen, and shows a still frame when the visitor prefers reduced motion.
 */
export function LottiePlayer({ src, label, className }: LottiePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    let observer: IntersectionObserver | undefined;
    let animation:
      | {
          play: () => void;
          pause: () => void;
          destroy: () => void;
          goToAndStop: (value: number, isFrame?: boolean) => void;
          totalFrames: number;
          addEventListener: (name: "DOMLoaded", cb: () => void) => void;
        }
      | undefined;

    void import("lottie-web/build/player/lottie_light").then(({ default: lottie }) => {
      if (cancelled) return;
      const instance = lottie.loadAnimation({
        container,
        renderer: "svg",
        loop: !reduceMotion,
        autoplay: false,
        path: src,
        rendererSettings: { preserveAspectRatio: "xMidYMid meet", progressiveLoad: true },
      });
      animation = instance;

      if (reduceMotion) {
        instance.addEventListener("DOMLoaded", () =>
          instance.goToAndStop(Math.floor(instance.totalFrames / 2), true),
        );
        return;
      }
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) instance.play();
          else instance.pause();
        },
        { threshold: 0.1 },
      );
      observer.observe(container);
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      animation?.destroy();
    };
  }, [src]);

  return <div ref={containerRef} className={className} role="img" aria-label={label} />;
}
