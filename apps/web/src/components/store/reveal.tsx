"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Animates its content the first time it enters the viewport.
 * `up` fades and lifts the block, `stagger` does so for each child in turn,
 * `clip` unveils it from the bottom while the image inside settles.
 */
export function Reveal({
  children,
  className,
  variant = "up",
  as: Tag = "div",
  delay,
}: {
  children: ReactNode;
  className?: string;
  variant?: "up" | "stagger" | "clip";
  as?: "div" | "ul";
  /** Seconds to wait once visible. */
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement & HTMLUListElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setShown(true);
        io.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      data-shown={shown}
      data-variant={variant}
      style={delay ? { transitionDelay: `${delay}s` } : undefined}
      className={cn("reveal", className)}
    >
      {children}
    </Tag>
  );
}

/** Words darken one after another as the paragraph scrolls through the viewport. */
export function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(0);
  const words = text.split(" ");

  useEffect(() => {
    const update = () => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const vh = window.innerHeight;
      setProgress(Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.5 + r.height))));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <span
          key={i}
          className="transition-opacity duration-300"
          style={{ opacity: i / words.length < progress ? 1 : 0.2 }}
        >
          {w}{" "}
        </span>
      ))}
    </p>
  );
}

/** Moves its content at 40% of scroll speed, as the page heroes do. */
export function Parallax({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const update = () => {
      const el = ref.current;
      if (el && window.scrollY < window.innerHeight * 1.2)
        el.style.transform = `translateY(${window.scrollY * 0.4}px)`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <div ref={ref} className={cn("absolute inset-0", className)}>
      {children}
    </div>
  );
}
