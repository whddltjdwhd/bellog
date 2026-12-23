import assert from "node:assert/strict";
import { test } from "node:test";
import type { ExtendedRecordMap } from "notion-types";
import {
  extractImageDimensions,
  findImageDimensions,
} from "./extract-image-dimensions.ts";

const recordMapWith = (...blocks: object[]) =>
  ({
    block: Object.fromEntries(
      blocks.map((value, index) => [String(index), { value }])
    ),
  }) as unknown as ExtendedRecordMap;

const dimensions = extractImageDimensions(
  recordMapWith(
    {
      id: "2e9f8344-a23e-80b1-b052-e0dbbfd8afd8",
      type: "image",
      properties: { source: [["attachment:7d92:image.png"]] },
      format: { block_width: 570, block_aspect_ratio: 0.5 },
    },
    {
      id: "external",
      type: "image",
      properties: { source: [["https://example.com/a.png"]] },
      format: { block_width: 300, block_aspect_ratio: 2 },
    },
    { id: "no-size", type: "image", properties: {}, format: {} }
  )
);

test("Notion의 비율은 세로 나누기 가로다", () => {
  const src =
    "https://app.notion.com/image/attachment%3A7d92%3Aimage.png?table=block&id=2e9f8344-a23e-80b1-b052-e0dbbfd8afd8&cache=v2";
  assert.deepEqual(findImageDimensions(dimensions, src), {
    width: 570,
    height: 285,
  });
});

test("Notion을 거치지 않는 그림은 주소로 찾는다", () => {
  assert.deepEqual(
    findImageDimensions(dimensions, "https://example.com/a.png"),
    { width: 300, height: 600 }
  );
});

test("크기를 모르는 그림은 undefined다", () => {
  assert.equal(findImageDimensions(dimensions, "https://x.com/b.png"), undefined);
  assert.equal(findImageDimensions(dimensions, "/images/c.png"), undefined);
});
