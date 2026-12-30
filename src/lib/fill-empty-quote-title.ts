import type { ExtendedRecordMap } from "notion-types";
import { getBlockValue } from "notion-utils";

// react-notion-x는 첫 줄이 빈 인용을 null로 그려서 안에 넣은 목록까지 사라진다.
export function fillEmptyQuoteTitle(
  recordMap: ExtendedRecordMap
): ExtendedRecordMap {
  Object.values(recordMap.block).forEach((blockWrapper) => {
    const block = getBlockValue(blockWrapper?.value);
    if (block?.type !== "quote" || !block.content?.length) return;

    block.properties ??= { title: [] };
  });

  return recordMap;
}
