import assert from "node:assert/strict";
import { test } from "node:test";
import type { ExtendedRecordMap } from "notion-types";
import { fillEmptyQuoteTitle } from "./fill-empty-quote-title.ts";

const fill = (value: object) => {
  const recordMap = { block: { a: { value } } } as unknown as ExtendedRecordMap;
  fillEmptyQuoteTitle(recordMap);
  return value;
};

test("첫 줄이 비고 안에 블록이 있는 인용은 빈 제목을 채운다", () => {
  assert.deepEqual(fill({ id: "a", type: "quote", content: ["b"] }), {
    id: "a",
    type: "quote",
    content: ["b"],
    properties: { title: [] },
  });
});

test("첫 줄이 있는 인용과 완전히 빈 인용은 그대로 둔다", () => {
  const titled = {
    id: "a",
    type: "quote",
    content: ["b"],
    properties: { title: [["인용"]] },
  };
  assert.deepEqual(fill(structuredClone(titled)), titled);
  assert.deepEqual(fill({ id: "a", type: "quote" }), { id: "a", type: "quote" });
});
