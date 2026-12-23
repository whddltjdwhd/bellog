import { useEffect, useState, type RefObject } from "react";

/** 요소가 화면에 조금이라도 보이는지. 재기 전에는 보인다고 본다. */
export function useIsOnScreen(ref: RefObject<HTMLElement | null>): boolean {
  const [isOnScreen, setIsOnScreen] = useState(true);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsOnScreen(entry.isIntersecting);
    });
    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [ref]);

  return isOnScreen;
}
