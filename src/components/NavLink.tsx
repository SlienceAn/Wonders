"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

type Props = ComponentProps<typeof Link> & {
  direction: "prev" | "next";
};

export default function NavLink({ direction, onClick, ...props }: Props) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        try {
          sessionStorage.setItem("civNavDirection", direction);
        } catch {
          // sessionStorage unavailable (private mode etc.) — fall back to default animation
        }
        onClick?.(e);
      }}
    />
  );
}
