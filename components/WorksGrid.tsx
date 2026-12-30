"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import type { WorkCategory, WorkMeta } from "@/lib/works";
import LoopVideo from "./LoopVideo";
import { useSwipe } from "@/lib/useSwipe";

// Split out: only works drawn in code need it.
const RedSheepCanvas = dynamic(() => import("./RedSheepCanvas"), { ssr: false });

const FULL_SIZE_THUMBNAIL_SLUGS = new Set([
  "2026-15-10-pure-freestyle",
  "2026-09-movie-land",
  "2026-01-noknok",
  "2025-01-dakdari",
  "2025-03-waffle",
  "2026-16-uzun-bi",
  "2026-14-jeju",
]);

const TAGS: { label: string; value: WorkCategory | "ALL" }[] = [
  { label: "ALL", value: "ALL" },
  { label: "PHOTO", value: "photo" },
  { label: "FILM", value: "film" },
  { label: "DESIGN", value: "design" },
  { label: "EDITORIAL", value: "editorial" },
  { label: "DISPLAY", value: "display" },
  { label: "DEV", value: "dev" },
];

// A slide clip plays on hover only when it belongs to the cover image itself.
const hoverVideo = (work: WorkMeta) =>
  work.videoSlides?.[work.cover] ?? work.videoFiles?.[0];

type Tag = WorkCategory | "ALL";

// Always on show; the others appear between them on hover.
const PINNED_TAGS = new Set<Tag>(["ALL", "photo", "design", "dev"]);

/** Desktop category list. Folded, it shows PINNED_TAGS (plus the current
    category, if it isn't one of them); pointing at it spreads those apart and
    the rest slide out from behind the label above. Everything moves by
    transform, so the grid beside it never shifts. */
function CategoryNav({ active, onSelect }: { active: Tag; onSelect: (tag: Tag) => void }) {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const openedAt = useRef(0);

  const show = (at: number) => {
    window.clearTimeout(closeTimer.current);
    if (!open) openedAt.current = at;
    setOpen(true);
  };
  // A short grace period, so brushing past the edge doesn't fold it.
  const hideSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 160);
  };

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  // Touch has no hover to end, so a tap elsewhere folds the list.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const isPinned = (tag: Tag) => PINNED_TAGS.has(tag) || tag === active;
  const foldedCount = TAGS.filter((t) => isPinned(t.value)).length;
  // Folded row: a hidden label waits behind the last shown one above it.
  const foldedRow = (i: number) =>
    TAGS.slice(0, i + 1).filter((t) => isPinned(t.value)).length - 1;

  const foldedTagAt = (clientY: number): Tag | undefined => {
    const nav = navRef.current;
    if (!nav) return;
    const rowHeight = parseFloat(getComputedStyle(nav).fontSize) * 1.2;
    const row = Math.floor((clientY - nav.getBoundingClientRect().top) / rowHeight);
    return TAGS.filter((t) => isPinned(t.value))[row]?.value;
  };

  return (
    <nav
      ref={navRef}
      aria-label="Categories"
      onPointerEnter={(e) => e.pointerType === "mouse" && show(e.timeStamp)}
      onPointerLeave={(e) => e.pointerType === "mouse" && hideSoon()}
      onFocus={(e) => e.target.matches(":focus-visible") && show(e.timeStamp)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && hideSoon()}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      style={{ height: `${(open ? TAGS.length : foldedCount) * 1.2 - 0.2}em` }}
      className="hidden md:sticky md:top-[8.85417vw] md:z-10 md:mr-[-2.447917vw] md:block md:w-[19.27083vw] md:shrink-0 md:text-[min(5.20833vw,calc((100vh-10vw)/8.2))] md:leading-none md:font-black"
    >
      {TAGS.map((tag, i) => {
        const current = active === tag.value;
        const shown = open || isPinned(tag.value);
        return (
          <button
            key={tag.value}
            type="button"
            aria-pressed={current}
            onClick={(e) => {
              // First tap on touch only unfolds; a mouse has unfolded it already.
              if (!open) return show(e.timeStamp);
              // Labels slide as the list unfolds. A click made while they do was
              // aimed at the folded row, not at whatever has just moved there.
              const aimed =
                e.detail > 0 && e.timeStamp - openedAt.current < 450
                  ? foldedTagAt(e.clientY)
                  : undefined;
              onSelect(aimed ?? tag.value);
              if ((e.nativeEvent as PointerEvent).pointerType === "touch") setOpen(false);
            }}
            style={{
              // Focusable at once when unfolding; hidden only after folding ends.
              transitionProperty: open ? "translate, opacity" : "translate, opacity, visibility",
              translate: `0 ${(open ? i : foldedRow(i)) * 1.2}em`,
              transitionDelay: `${open ? i * 22 : (TAGS.length - 1 - i) * 14}ms`,
              transitionDuration: open ? "620ms" : "440ms",
            }}
            className={`absolute top-0 left-0 text-left whitespace-nowrap ease-[cubic-bezier(0.32,0,0,1)] motion-reduce:!duration-0 motion-reduce:!delay-0 ${
              shown ? "visible opacity-100" : "invisible opacity-0"
            } ${isPinned(tag.value) ? "z-10" : ""}`}
          >
            {/* Own element: hovering must not wait for the unfolding delay above. */}
            <span
              className={`block transition-opacity duration-200 hover:opacity-100 ${
                current ? "opacity-100" : "opacity-30"
              }`}
            >
              {tag.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

export default function WorksGrid({
  works,
}: {
  works: (WorkMeta & { coverUrl: string })[];
}) {
  const [active, setActive] = useState<WorkCategory | "ALL">("ALL");
  const [hovered, setHovered] = useState<string | null>(null);
  const [tagSlide, setTagSlide] = useState(0);
  const tagRailRef = useRef<HTMLDivElement>(null);

  useSwipe(
    tagRailRef,
    (direction) => {
      setTagSlide((i) => Math.min(TAGS.length - 1, Math.max(0, i + direction)));
    },
    { axis: "x" }
  );

  const filtered =
    active === "ALL" ? works : works.filter((w) => w.category.includes(active));

  return (
    <main className="relative flex min-h-screen flex-col bg-[#0c0c0c] pt-[21.79487vw] text-white md:pt-[8.85417vw]">
      {/* Mobile: full-viewport-width tag pager, swipe to bring the next tag into
          view and tap to select (Figma "M 3. Works" — each label is its own
          screen-width slide, not a compact chip). Positioned absolutely at its
          exact Figma top (measured from the page top, not from the header
          spacer) so the grid below doesn't depend on estimating this row's
          rendered text height. Left inset matches the grid's own left padding
          below (not Figma's literal value) so the tag text lines up with the
          grid's left edge. */}
      <div
        ref={tagRailRef}
        className="absolute inset-x-0 top-[23.07692vw] h-[16.6667vw] touch-pan-y overflow-hidden text-[10.7692vw] font-black opacity-90 md:hidden"
      >
        <div
          className="flex ease-[cubic-bezier(0.65,0,0.35,1)] transition-transform duration-300"
          style={{ transform: `translateX(-${tagSlide * 100}vw)` }}
        >
          {TAGS.map((tag) => (
            <button
              key={tag.value}
              type="button"
              onClick={() => setActive(tag.value)}
              className={`w-screen shrink-0 pl-[6.41026vw] text-left transition-opacity ${
                active === tag.value ? "opacity-100" : "opacity-30"
              }`}
            >
              {tag.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-[17.94872vw] flex w-full flex-col px-[6.41026vw] pb-[6.92308vw] md:mt-0 md:ml-[4.42708vw] md:w-[94.01042vw] md:flex-row md:px-0 md:pb-[3.125vw]">
        {/* Desktop: Figma size (5.20833vw), shrinking only when the viewport is too
            short for all 7 sticky labels (7 lines + 6 gaps of 0.2em = 8.2em). */}
        <CategoryNav active={active} onSelect={setActive} />

        <div className="grid grid-cols-2 gap-[1.92308vw] content-start md:flex-1 md:grid-cols-5 md:gap-[0.78125vw]">
          {filtered.map((work) => (
            <Link
              key={work.slug}
              href={`/works/${work.slug}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(work.slug)}
              onPointerLeave={() => setHovered(null)}
              className="group relative aspect-[284.4/457.5] w-full overflow-hidden bg-white/5 transition-transform duration-300 ease-out md:hover:scale-[0.94]"
            >
              <Image
                src={work.coverUrl}
                alt={work.title.ko}
                fill
                sizes={
                  FULL_SIZE_THUMBNAIL_SLUGS.has(work.slug)
                    ? undefined
                    : "(min-width: 768px) 20vw, 50vw"
                }
                className="object-cover"
              />
              {/* Mounted only while hovered, so the grid never downloads clips up
                  front; the cover shows through until the first frame is ready. */}
              {hovered === work.slug && hoverVideo(work) && (
                <LoopVideo
                  src={hoverVideo(work)!}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              {hovered === work.slug && work.heroGraphic && (
                <RedSheepCanvas
                  scene={work.heroGraphic}
                  className="absolute inset-0 h-full w-full"
                />
              )}
              <div className="absolute inset-0 bg-black/45 opacity-0 transition-opacity duration-300 md:group-hover:opacity-100">
                <p className="absolute top-[1.04167vw] right-[1.04167vw] text-[1.041667vw] text-white/60">
                  {work.year}
                </p>
                <p className="absolute bottom-[0.625vw] left-[1.04167vw] text-[1.770833vw] font-[850] text-white">
                  {work.title.ko}
                </p>
              </div>
            </Link>
          ))}
          {filtered.length === 0 && (
            <p className="col-span-2 text-white/40 md:col-span-5">
              해당 분류의 작업물이 아직 없습니다.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
