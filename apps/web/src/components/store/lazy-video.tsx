"use client";

import { useEffect, useRef } from "react";

/** Muted looping clip that loads and plays only while it is on screen. */
export function LazyVideo({ id }: { id: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      // play() rejects if the element is paused again before it starts.
      if (e?.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      src={`/store/videos/${id}.mp4`}
      poster={`/store/posters/${id}.webp`}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      className="absolute inset-0 size-full object-cover"
    />
  );
}
