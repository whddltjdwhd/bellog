export interface HeadingPosition {
  id: string;
  top: number;
}

/** 기준선을 지난 마지막 제목. 첫 제목에 닿기 전에는 첫 제목 */
export function findActiveHeading(
  headings: HeadingPosition[],
  line: number
): string | null {
  const passed = headings.filter((heading) => heading.top <= line);
  return (passed.at(-1) ?? headings[0])?.id ?? null;
}
