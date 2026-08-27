"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

// 圖片載入完成前先隱藏、載入完成後淡入，避免圖片在版面上直接彈出
export default function FadeImage({
  className = "",
  onLoad,
  alt,
  ...props
}: ImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <Image
      {...props}
      alt={alt}
      className={`transition-opacity duration-500 ease-out ${loaded ? "opacity-100" : "opacity-0"} ${className}`}
      onLoad={(event) => {
        setLoaded(true);
        onLoad?.(event);
      }}
    />
  );
}
