"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isAdExcludedRoute, ADSTERRA_POPUNDER_SRC, ADSTERRA_SMARTLINK_URL } from "@/app/lib/ads";
import { useAuth } from "@/components/AuthProvider";
import { hasActiveSubscription } from "@/app/lib/subscriptionPlans";
import { useAdSettings } from "./AdController";

/**
 * Returns true if accessed via an administrative subdomain.
 */
function isAdminHost(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host.startsWith("admin.") || host.startsWith("admin.localhost");
}

/**
 * Purges any Adsterra overlays, iframes, or tracking anchors from the DOM.
 */
function purgeAdsterraElements(): void {
  if (typeof document === "undefined") return;
  const selectors = [
    "iframe[src*='disregardpervertmural']",
    "a[href*='disregardpervertmural']",
    "div[id*='disregardpervertmural']",
    "iframe[src*='portalfluently']",
    "a[href*='portalfluently']",
    "div[id*='portalfluently']",
    "iframe[src*='bauval.org']",
    "a[href*='bauval.org']",
    "div[id*='bauval']",
    "iframe[src*='abscloud.org']",
    "a[href*='abscloud.org']",
    "div[id*='abscloud']",
    "iframe[src*='araplhn.org']",
    "a[href*='araplhn.org']",
    "div[id*='container-8eb9029bb810ce5acaa5919fc62e556a']",
    "[data-adsterra]",
  ];
  const nodes = document.querySelectorAll(selectors.join(", "));
  nodes.forEach((node) => {
    try {
      node.remove();
    } catch {
      // Ignored if already removed
    }
  });
}

/**
 * AdsterraPopunder Component.
 * 
 * Works alongside the static anti-adblock script in <head> while enforcing
 * strict protection on interactive science simulations (/labs/*) and admin routes (/admin/*):
 * 1. Blocks window.open popunders when clicking inside simulation canvases or admin screens.
 * 2. Purges any dynamically injected transparent overlay click-traps, SocialBars, or iframes.
 * 3. Restores standard behavior on public discovery routes (landing pages, blog, tracks).
 */
export default function AdsterraPopunder() {
  const pathname = usePathname();
  const { user, authState } = useAuth();
  const adSettings = useAdSettings();
  const isPlanUser = hasActiveSubscription(user);
  const isAuthLoading = authState === "LOADING";

  useEffect(() => {
    const shouldExclude =
      isAdExcludedRoute(pathname) ||
      isAdminHost() ||
      isAuthLoading ||
      isPlanUser ||
      !adSettings.allowed ||
      !adSettings.networks.adsterraPopunder;

    if (shouldExclude) {
      purgeAdsterraElements();
      const popScript = document.getElementById("ol-adsterra-popunder");
      if (popScript) popScript.remove();

      // Intercept and neutralize window.open calls targeted at adsterra / popunders while in labs
      const originalWindowOpen = window.open;
      window.open = function (
        url?: string | URL,
        target?: string,
        features?: string
      ): Window | null {
        const urlStr = typeof url === "string" ? url : url?.toString() || "";
        if (
          urlStr.includes("disregardpervertmural") ||
          urlStr.includes("portalfluently") ||
          urlStr.includes("adsterra") ||
          urlStr.includes("bauval") ||
          urlStr.includes("abscloud") ||
          urlStr.includes("araplhn")
        ) {
          return null;
        }
        return originalWindowOpen.apply(this, arguments as any);
      };

      // MutationObserver to immediately destroy any Adsterra popunder overlay added during simulation use
      const observer = new MutationObserver((mutations) => {
        let detected = false;
        for (const mutation of mutations) {
          for (const node of Array.from(mutation.addedNodes)) {
            if (node instanceof HTMLElement) {
              const tag = node.tagName.toLowerCase();
              const src = node.getAttribute("src") || "";
              const href = node.getAttribute("href") || "";
              if (
                src.includes("disregardpervertmural") ||
                href.includes("disregardpervertmural") ||
                src.includes("portalfluently") ||
                href.includes("portalfluently") ||
                src.includes("bauval") ||
                href.includes("bauval") ||
                src.includes("abscloud") ||
                href.includes("abscloud") ||
                src.includes("araplhn") ||
                href.includes("araplhn") ||
                (tag === "iframe" &&
                  (src.includes("disregard") ||
                    src.includes("fluently") ||
                    src.includes("bauval") ||
                    src.includes("abscloud") ||
                    src.includes("araplhn")))
              ) {
                detected = true;
                break;
              }
            }
          }
          if (detected) break;
        }
        if (detected) {
          purgeAdsterraElements();
        }
      });

      observer.observe(document.body, { childList: true, subtree: true });

      return () => {
        window.open = originalWindowOpen;
        observer.disconnect();
      };
    }
  }, [pathname, isPlanUser, isAuthLoading, adSettings]);

  return null;
}

export { ADSTERRA_POPUNDER_SRC, ADSTERRA_SMARTLINK_URL };
