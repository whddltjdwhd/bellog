import type { ExtendedRecordMap } from "notion-types";
import { getBlockValue } from "notion-utils";

export interface ImageDimensions {
  width: number;
  height: number;
}

/** 블록 id와 원본 주소로 찾을 수 있는 그림 크기 */
export type ImageDimensionsMap = Map<string, ImageDimensions>;

export function extractImageDimensions(
  recordMap: ExtendedRecordMap
): ImageDimensionsMap {
  const dimensionsMap: ImageDimensionsMap = new Map();

  Object.values(recordMap.block).forEach((blockWrapper) => {
    const block = getBlockValue(blockWrapper?.value);
    if (block?.type !== "image") return;

    const width = block.format?.block_width;
    // Notion의 비율은 CSS와 반대로 세로를 가로로 나눈 값이다.
    const heightPerWidth = block.format?.block_aspect_ratio;
    if (!width || !heightPerWidth) return;

    const dimensions = {
      width: Math.round(width),
      height: Math.round(width * heightPerWidth),
    };
    const source = block.properties?.source?.[0]?.[0];

    dimensionsMap.set(block.id, dimensions);
    if (source) dimensionsMap.set(source, dimensions);
  });

  return dimensionsMap;
}

export function findImageDimensions(
  dimensionsMap: ImageDimensionsMap,
  src: string
): ImageDimensions | undefined {
  // Notion을 거치는 그림 주소에는 블록 id가 붙는다.
  const query = src.split("?")[1];
  const blockId = new URLSearchParams(query).get("id");

  return dimensionsMap.get(src) ?? dimensionsMap.get(blockId ?? "");
}
