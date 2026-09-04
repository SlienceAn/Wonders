"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

type Props = {
  prevHref: string;
  nextHref: string;
};

/** 桌機詳細頁：鍵盤左右方向鍵切換上一個／下一個文明 */
export default function KeyboardCivNav({ prevHref, nextHref }: Props) {
  const router = useRouter();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.body.dataset.lightboxOpen === "true") return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }

      const direction = e.key === "ArrowLeft" ? "prev" : "next";
      const href = direction === "prev" ? prevHref : nextHref;
      try {
        sessionStorage.setItem("civNavDirection", direction);
      } catch {
        // sessionStorage unavailable (private mode etc.) — fall back to default animation
      }
      router.replace(href);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [prevHref, nextHref, router]);

  return null;
}
