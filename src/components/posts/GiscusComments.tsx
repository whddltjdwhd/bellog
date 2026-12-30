"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import Giscus from "@giscus/react";
import { GISCUS_CONFIG } from "@/constants/site";

const GISCUS_ORIGIN = "https://giscus.app";

export default function GiscusComments() {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "dark" ? "dark" : "light";
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 위젯은 iframe load 시점에 테마를 보내지만 giscus 앱이 아직 수신 전이라 유실된다.
  // giscus가 보낸 첫 메시지를 준비 신호로 삼아 현재 테마를 다시 보낸다.
  useEffect(() => {
    const syncTheme = (event: MessageEvent) => {
      if (event.origin !== GISCUS_ORIGIN) return;

      window.removeEventListener("message", syncTheme);
      event.source?.postMessage(
        { giscus: { setConfig: { theme } } },
        { targetOrigin: GISCUS_ORIGIN }
      );
    };

    window.addEventListener("message", syncTheme);
    return () => window.removeEventListener("message", syncTheme);
  }, [theme]);

  if (!mounted) {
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
      emitMetadata="1" // 댓글이 있는 글에서도 준비 신호를 받기 위해 필요
      inputPosition="top"
      theme={theme}
      lang="ko"
      loading="lazy"
    />
  );
}
