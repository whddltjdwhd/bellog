"use client";

import { useTheme } from "next-themes";
import Giscus from "@giscus/react";
import { GISCUS_CONFIG } from "@/constants/site";
import { useIsMounted } from "@/hooks/useIsMounted";

export default function GiscusComments() {
  const { resolvedTheme } = useTheme();
  const isMounted = useIsMounted();

  if (!isMounted) {
    return <div className="h-32" />; // 로딩 중 placeholder
  }

  return (
    <Giscus
      id="comments"
      repo={GISCUS_CONFIG.repo}
      repoId={GISCUS_CONFIG.repoId}
      category={GISCUS_CONFIG.category}
      categoryId={GISCUS_CONFIG.categoryId}
      mapping="pathname"
      strict="0"
      reactionsEnabled="1"
      emitMetadata="0"
      inputPosition="top"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      lang="ko"
      loading="lazy"
    />
  );
}
