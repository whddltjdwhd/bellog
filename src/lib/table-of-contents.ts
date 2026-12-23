import { ExtendedRecordMap, PageBlock } from "notion-types";
import {
  getBlockValue,
  getPageTableOfContents,
  TableOfContentsEntry,
} from "notion-utils";

export function getTableOfContents(
  recordMap: ExtendedRecordMap
): TableOfContentsEntry[] {
  const rootPageId = Object.keys(recordMap.block)[0];
  const page = getBlockValue(recordMap.block[rootPageId]?.value);

  if (!page) return [];

  return getPageTableOfContents(page as PageBlock, recordMap);
}
