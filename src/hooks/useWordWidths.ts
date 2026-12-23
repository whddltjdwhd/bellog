import { useEffect, useState, type RefObject } from "react";

const HEADLINE_FONT = "800 100px 'Pretendard Variable'";
const FONT_WAIT_MS = 2500;

function measureWordWidths(
  container: HTMLElement,
  words: readonly string[]
): number[] {
  const probe = document.createElement("span");
  probe.style.cssText =
    "position:absolute;visibility:hidden;white-space:nowrap;text-indent:0";
  container.append(probe);

  const fontSize = parseFloat(getComputedStyle(probe).fontSize);
  const widths = words.map((word) => {
    probe.textContent = word;
    return probe.getBoundingClientRect().width / fontSize;
  });

  probe.remove();
  return widths;
}

/** 글꼴을 받은 뒤 잰 낱말의 폭. 단위는 em이고, 재기 전에는 null이다. */
export function useWordWidths(
  ref: RefObject<HTMLElement | null>,
  words: readonly string[]
): number[] | null {
  const [widths, setWidths] = useState<number[] | null>(null);

  useEffect(() => {
    let isActive = true;
    let fontTimeout = 0;

    const measure = () => {
      if (!isActive || !ref.current) return;
      setWidths(measureWordWidths(ref.current, words));
    };

    const fontLoad = document.fonts.load(HEADLINE_FONT, words.join(""));
    const fontWait = new Promise((resolve) => {
      fontTimeout = window.setTimeout(resolve, FONT_WAIT_MS);
    });

    // 글꼴을 받지 못해도 대체 글꼴의 폭으로 진행한다.
    Promise.race([fontLoad, fontWait]).then(measure, measure);
    document.fonts.addEventListener("loadingdone", measure);

    return () => {
      isActive = false;
      window.clearTimeout(fontTimeout);
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, [ref, words]);

  return widths;
}
