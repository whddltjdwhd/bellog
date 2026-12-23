import { useEffect, useRef, useState } from "react";

const HOLD_MS = 2300;
const TRANSITION_MS = 550;

interface WordRotationOptions {
  enabled: boolean;
  onChange?: (index: number) => void;
}

export function useWordRotation(
  count: number,
  { enabled, onChange }: WordRotationOptions
): number {
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!enabled) return;

    let timer = 0;

    const scheduleNext = () => {
      timer = window.setTimeout(() => {
        indexRef.current = (indexRef.current + 1) % count;
        setIndex(indexRef.current);
        onChangeRef.current?.(indexRef.current);
        scheduleNext();
      }, HOLD_MS + TRANSITION_MS);
    };

    // 가려진 탭에서는 넘기지 않아 밀린 전환이 한꺼번에 나오지 않는다.
    const syncWithVisibility = () => {
      window.clearTimeout(timer);
      if (!document.hidden) scheduleNext();
    };

    syncWithVisibility();
    document.addEventListener("visibilitychange", syncWithVisibility);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", syncWithVisibility);
    };
  }, [count, enabled]);

  return enabled ? index : 0;
}
