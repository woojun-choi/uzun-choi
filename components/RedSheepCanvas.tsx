"use client";

import { useEffect, useRef } from "react";
import {
  drawRedSheep,
  SCENE_CREAM,
  SCENE_FPS,
  SCENE_STILL,
  starsUnder,
  type RedSheepScene,
} from "@/lib/redSheep";

/** Canvases that share a clock always show the same frame. The home carousel
    needs this: its looping clone of a slide is swapped for the real one. */
export type SceneClock = { start: number; last: number; painters: Set<(t: number) => void> };
export const createSceneClock = (): SceneClock => ({ start: 0, last: -Infinity, painters: new Set() });

/** Draws a scene from lib/redSheep.ts in place of a video. Fills its box like
    object-cover, runs only while on screen, and restarts when it comes back. */
export default function RedSheepCanvas({
  scene,
  clock,
  avoidUi = false,
  className,
  onClick,
}: {
  scene: RedSheepScene;
  clock?: SceneClock;
  /** Home only: leave out stars that would sit under the title, header or ScrollNav. */
  avoidUi?: boolean;
  className?: string;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const shared = clock ?? createSceneClock();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let time = still ? SCENE_STILL[scene] : 0;

    let hidden: Set<number> | undefined;

    const paint = (t: number) => {
      time = t;
      if (el.width && el.height) drawRedSheep(ctx, el.width, el.height, scene, t, hidden);
    };
    shared.painters.add(paint);

    // clientWidth ignores the grid card's hover scale, so no redraw while it animates.
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
      if (avoidUi && el.width && el.height) {
        // The slide fills the viewport, so fixed UI shares its origin; the title
        // moves with the slide and is measured against the canvas instead.
        const own = el.getBoundingClientRect();
        const rects = [
          ...[...(el.parentElement?.querySelectorAll("[data-hero-title]") ?? [])].map((n) => {
            const r = n.getBoundingClientRect();
            return [r.x - own.x, r.y - own.y, r.width, r.height];
          }),
          ...[...document.querySelectorAll("header a, header button, div.hero-chrome")].map((n) => {
            const r = n.getBoundingClientRect();
            return [r.x, r.y, r.width, r.height];
          }),
        ].filter((r) => r[2] > 0);
        hidden = starsUnder(el.width, el.height, rects.map((r) => r.map((v) => v * dpr)));
      }
      paint(time);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(el);
    // The title changes width when its font arrives.
    const title = avoidUi && el.parentElement?.querySelector("[data-hero-title]");
    if (title) resizeObserver.observe(title);

    let frame = -1;
    let entering = false;
    const tick = (now: number) => {
      // Restart only when coming back on screen, never mid-play: a slow or
      // throttled device can leave long gaps between frames.
      if (entering && now - shared.last > 300) shared.start = now;
      entering = false;
      shared.last = now;
      const t = Math.max(0, now - shared.start) / 1000;
      const next = Math.floor(t * SCENE_FPS);
      if (next !== frame) {
        frame = next;
        shared.painters.forEach((p) => p(t));
      }
      raf = requestAnimationFrame(tick);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (!entry.isIntersecting) return;
      entering = true;
      raf = requestAnimationFrame(tick);
    });
    if (!still) visibility.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      visibility.disconnect();
      resizeObserver.disconnect();
      shared.painters.delete(paint);
    };
  }, [scene, clock, avoidUi]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      onClick={onClick}
      className={className}
      style={{ background: SCENE_CREAM }}
    />
  );
}
