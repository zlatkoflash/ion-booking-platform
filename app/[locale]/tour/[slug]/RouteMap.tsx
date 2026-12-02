"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

/*function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === "true") return resolve();
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error(`Failed to load ${src}`)), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "true";
        resolve();
      },
      { once: true }
    );
    script.addEventListener("error", () => reject(new Error(`Failed to load ${src}`)), { once: true });
    document.body.appendChild(script);
  });
}*/


declare global {
  interface Window {
    L?: any;
    WIT_LEAFMAP?: {
      mount: (
        el: HTMLElement | null,
        stops: any[],
        opts?: Record<string, any>
      ) => any;
      whenReady?: (map: any, cb: () => void, timeout?: number) => void;
    };
    WIT_MAP?: {
      svg: (stops: any[], opts?: Record<string, any>) => string;
    };
  }
}

export default function RouteMap({ route, photo }: { route: any; photo: string }) {
  const box = useRef<HTMLDivElement | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let map: any = null;
    const stops = Array.isArray(route) ? route : route?.stops || [];

    setLive(false);

    (async () => {
      if (!box.current || !stops.length) return;

      const w = window as any;

      if (!w.L) {
        const mod = await import("leaflet");
        if (cancelled) return;
        w.L = (mod as any).default ?? mod;
      }

      /*if (!w.WIT_LEAFMAP) {
        await loadScriptOnce("./WIT_LEAFMAP.js");
        if (cancelled) return;
      }*/
      if (!w.WIT_LEAFMAP) {
        // @ts-ignore - client IIFE module in the same folder
        await import("./WIT_LEAFMAP.js");
        if (cancelled) return;
      }

      if (!box.current || !w.WIT_LEAFMAP) return;

      map = w.WIT_LEAFMAP.mount(box.current, stops, {
        padding: [30, 30],
        maxZoom: 17,
      });

      if (!cancelled) {
        setLive(Boolean(map));
      }
    })();

    return () => {
      cancelled = true;
      if (map) {
        map.remove();
      }
    };
  }, [route]);

  const stops = Array.isArray(route) ? route : route?.stops || [];
  const fallbackSvg =
    !live && typeof window !== "undefined" && (window as any).WIT_MAP
      ? (window as any).WIT_MAP.svg(stops, { photo })
      : "";

  const fallback =
    fallbackSvg ||
    `<div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: var(--wit-gray-400); font-size: 14px;">Map loading…</div>`;

  return (
    <div style={{ marginTop: 16 }}>
      <div
        style={{
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-lg)",
          overflow: "hidden",
          position: "relative",
          height: 260,
          background: "var(--wit-gray-50)",
        }}
      >
        <div ref={box} style={{ position: "absolute", inset: 0 }} />
        {!live && fallback && (
          <div
            style={{ position: "absolute", inset: 0, lineHeight: 0 }}
            dangerouslySetInnerHTML={{ __html: fallback }}
          />
        )}
      </div>
      <p
        style={{
          fontSize: 11.5,
          lineHeight: 1.5,
          color: "var(--color-text-subtle)",
          margin: "7px 2px 0",
        }}
      >
        Numbered stops in visit order - stop 1 is where you meet your guide.
        Exact order can flex on the day.
      </p>
    </div>
  );
}