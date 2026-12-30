import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** 서버 렌더링과 hydration 중에는 false, 그 뒤에는 true. */
export function useIsMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
