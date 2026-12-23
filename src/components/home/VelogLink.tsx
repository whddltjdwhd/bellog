import type { CSSProperties } from "react";
import { VELOG_URL } from "@/constants/home";
import "./pixel-art.css";

const WRITTEN_LINES = [
  "#######.#####.###",
  ".................",
  "####.########.##.",
  ".................",
  "######.####.#####",
  ".................",
  "###.####|........",
].join("");
const COLUMNS = 17;
const WRITE_STEP_MS = 24;

function cellClassName(mark: string, index: number): string | undefined {
  if (mark === "|") return "is-caret";
  if (mark !== "#") return undefined;

  const column = index % COLUMNS;
  const startsWord = column === 0 || WRITTEN_LINES[index - 1] !== "#";
  const endsWord =
    column === COLUMNS - 1 || WRITTEN_LINES[index + 1] !== "#";

  return ["is-ink", startsWord && "is-start", endsWord && "is-end"]
    .filter(Boolean)
    .join(" ");
}

const CELLS = Array.from(WRITTEN_LINES, (mark, index) => {
  const inkBefore = WRITTEN_LINES.slice(0, index).replace(/[^#]/g, "").length;

  return {
    key: index,
    className: cellClassName(mark, index),
    style: { "--delay": inkBefore * WRITE_STEP_MS } as CSSProperties,
  };
});

export default function VelogLink() {
  return (
    <a
      href={VELOG_URL}
      target="_blank"
      rel="noopener noreferrer"
      data-home-link
      className="pixel-link block flex-1 focus-visible:outline-offset-8"
    >
      <span aria-hidden className="pixel-cells pixel-velog">
        {CELLS.map(({ key, ...cell }) => (
          <i key={key} {...cell} />
        ))}
      </span>
      <span className="mt-2 flex items-baseline justify-between leading-normal font-bold tracking-[-0.02em] wide:mt-3 wide:-mb-1.5">
        Velog{" "}
        <small className="text-sm font-medium tracking-normal text-muted-foreground">
          예전 글
        </small>
      </span>
    </a>
  );
}
