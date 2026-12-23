import type { CSSProperties } from "react";
import { GITHUB_URL } from "@/constants/home";
import "./pixel-art.css";

const CODE_SYMBOL = [
  "....#.....#..#...",
  "...#......#...#..",
  "..#......#.....#.",
  ".#.......#......#",
  "..#......#.....#.",
  "...#....#.....#..",
  "....#...#....#...",
];

// 서버와 브라우저가 같은 잔디를 그리도록 Math.random 대신 자리로 정한다.
function grassLevel(x: number, y: number): number {
  const noise = Math.abs(Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 1;
  if (noise < 0.4) return 0;
  if (noise < 0.7) return 1;
  if (noise < 0.9) return 2;
  return 3;
}

const CELLS = CODE_SYMBOL.flatMap((row, y) =>
  Array.from(row, (mark, x) => ({
    key: `${x}-${y}`,
    className: mark === "#" ? "is-ink" : undefined,
    style: {
      "--delay": x * 34 + y * 16,
      "--grass": `var(--grass-${grassLevel(x, y)})`,
    } as CSSProperties,
  }))
);

export default function GithubLink() {
  return (
    <a
      href={GITHUB_URL}
      target="_blank"
      rel="noopener noreferrer"
      data-home-link
      className="pixel-link block flex-1 focus-visible:outline-offset-8"
    >
      <span aria-hidden className="pixel-cells pixel-github">
        {CELLS.map(({ key, ...cell }) => (
          <i key={key} {...cell} />
        ))}
      </span>
      <span className="mt-2 flex items-baseline justify-between leading-normal font-bold tracking-[-0.02em] wide:mt-3 wide:-mb-1.5">
        GitHub{" "}
        <small className="text-sm font-medium tracking-normal text-muted-foreground">
          코드
        </small>
      </span>
    </a>
  );
}
