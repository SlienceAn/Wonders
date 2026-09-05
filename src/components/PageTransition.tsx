"use client";

import { useLayoutEffect, useRef } from "react";

export default function PageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    try {
      const direction = sessionStorage.getItem("civNavDirection");
      sessionStorage.removeItem("civNavDirection");
      if (direction === "next") {
        el.classList.remove("animate-page-in");
        el.classList.add("animate-slide-in-right");
      } else if (direction === "prev") {
        el.classList.remove("animate-page-in");
        el.classList.add("animate-slide-in-left");
      }
    } catch {
      // sessionStorage unavailable — keep default fade-up
    }
  }, []);

  return (
    <div
      ref={ref}
      className="animate-page-in relative flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      {children}
    </div>
  );
}
