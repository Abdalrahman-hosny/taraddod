"use client";

import { useEffect, useRef, useState } from "react";

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.classList.add("is-in");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${className}`} style={{ "--d": `${delay}ms` } as React.CSSProperties}>
      {children}
    </div>
  );
}

export function Countdown({ target }: { target: string }) {
  const [left, setLeft] = useState<{ d: number; h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, new Date(target).getTime() - Date.now());
      setLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff / 3600000) % 24),
        m: Math.floor((diff / 60000) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [target]);

  const cells = [
    { label: "يوم", value: left?.d },
    { label: "ساعة", value: left?.h },
    { label: "دقيقة", value: left?.m },
    { label: "ثانية", value: left?.s },
  ];

  return (
    <div className="flex gap-2" role="timer" aria-live="off">
      {cells.map((cell) => (
        <div key={cell.label} className="border border-paper/30 px-3 py-2 text-center">
          <div className="num text-2xl font-bold text-paper tabular-nums">
            {cell.value === undefined ? "--" : String(cell.value).padStart(2, "0")}
          </div>
          <div className="label !text-paper/60">{cell.label}</div>
        </div>
      ))}
    </div>
  );
}

export function QtyStepper({
  value,
  max,
  onChange,
  label = "الكمية",
}: {
  value: number;
  max: number;
  onChange: (next: number) => void;
  label?: string;
}) {
  return (
    <div className="inline-flex items-stretch border border-ink" aria-label={label}>
      <button
        type="button"
        className="w-10 text-lg hover:bg-ink hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        aria-label="أنقص الكمية"
      >
        −
      </button>
      <span className="num flex w-10 items-center justify-center border-x border-ink text-sm font-semibold">{value}</span>
      <button
        type="button"
        className="w-10 text-lg hover:bg-ink hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="زود الكمية"
      >
        +
      </button>
    </div>
  );
}
