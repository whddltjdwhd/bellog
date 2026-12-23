"use client";

import type { CSSProperties, ReactEventHandler } from "react";
import { useImageDimensions } from "./ImageDimensionsContext";

interface OptimizedNotionImageProps {
  src: string;
  alt?: string;
  className?: string;
  style?: CSSProperties;
  loading?: "lazy" | "eager";
  priority?: boolean;
  preload?: boolean;
  onLoad?: ReactEventHandler<HTMLImageElement>;
}

export function OptimizedNotionImage({
  src,
  alt = "",
  className,
  style,
  loading = "lazy",
  priority = false,
  preload = false,
  onLoad,
}: OptimizedNotionImageProps) {
  const dimensions = useImageDimensions(src);
  // 크기를 아는 그림은 본문 그림뿐이다. 페이지 아이콘과 북마크 그림의 크기는 부모가 정한다.
  // 본문 그림은 Notion에서 정한 폭을 넘지 않게 하고, 받기 전부터 자리를 잡아 글이 밀리지 않게 한다.
  const sizing = dimensions && {
    width: dimensions.width,
    height: dimensions.height,
    style: { ...style, width: dimensions.width, height: "auto" },
  };

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className || undefined}
      loading={priority || preload ? "eager" : loading}
      decoding="async"
      onLoad={onLoad}
      style={style}
      {...sizing}
    />
  );
}
