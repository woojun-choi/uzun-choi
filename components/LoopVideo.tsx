"use client";

import { useEffect, useRef } from "react";

/** Silent looping clip that sits where a still image would. Stays on its
    poster (or stays transparent without one) for prefers-reduced-motion. */
export default function LoopVideo({
  src,
  poster,
  className,
  onClick,
}: {
  src: string;
  poster?: string;
  className?: string;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  // Started from here rather than with the autoPlay attribute: React leaves
  // `muted` out of server-rendered HTML, and browsers block unmuted autoplay.
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.muted = true;
    // Only while on screen: a clip further down the page isn't downloaded
    // until it's scrolled to.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [src]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      onClick={onClick}
      className={className}
    />
  );
}
