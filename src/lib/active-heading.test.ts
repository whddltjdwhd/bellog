import assert from "node:assert/strict";
import { test } from "node:test";
import { findActiveHeading } from "./active-heading.ts";

const headings = [{ id: "a", top: 400 }, { id: "b", top: 900 }, { id: "c", top: 1500 }];

test("기준선을 지난 마지막 제목을 고른다", () => {
  assert.equal(findActiveHeading(headings, 900), "b");
  assert.equal(findActiveHeading(headings, 1499), "b");
  assert.equal(findActiveHeading(headings, 9999), "c");
});

test("첫 제목 전에는 첫 제목, 제목이 없으면 null", () => {
  assert.equal(findActiveHeading(headings, 0), "a");
  assert.equal(findActiveHeading([], 500), null);
});
