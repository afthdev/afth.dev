"use client";

import { useEffect } from "react";

function scrollPageToTop(behavior: ScrollBehavior) {
  window.scrollTo({ top: 0, left: 0, behavior });
}

export default function ScrollToTopOnMount({ route }: { route: string }) {
  useEffect(() => {
    const previousRestoration =
      "scrollRestoration" in window.history
        ? window.history.scrollRestoration
        : null;

    if (previousRestoration !== null) {
      window.history.scrollRestoration = "manual";
    }

    scrollPageToTop("instant");
    const frameId = window.requestAnimationFrame(() => {
      scrollPageToTop("instant");
    });

    const handlePageShow = () => {
      scrollPageToTop("instant");
    };

    const handleSameRouteClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as Element | null)?.closest("a[href]");
      if (!anchor) return;

      if (anchor.getAttribute("href") === route) {
        event.preventDefault();
        const prefersReducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        scrollPageToTop(prefersReducedMotion ? "instant" : "smooth");
      }
    };

    window.addEventListener("pageshow", handlePageShow);
    document.addEventListener("click", handleSameRouteClick, true);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("pageshow", handlePageShow);
      document.removeEventListener("click", handleSameRouteClick, true);
      if (previousRestoration !== null) {
        window.history.scrollRestoration = previousRestoration;
      }
    };
  }, [route]);

  return null;
}
