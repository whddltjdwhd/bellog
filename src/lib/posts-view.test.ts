import assert from "node:assert/strict";
import { test } from "node:test";
import type { Post } from "@/types";
import { countTags, filterPostsByTag, formatFullDate, formatMonthDay, groupPostsByYear, isRedundantDescription } from "./posts-view.ts";

const post = (slug: string, date: string, tags: string[]): Post => ({
  id: slug, slug, title: slug, description: "", date, tags, status: "published",
});
const posts = [
  post("a", "2026-01-18", ["recap"]),
  post("b", "2025-12-14", ["front", "recap"]),
  post("c", "2025-09-22", ["front"]),
  post("d", "2024-12-06", ["front", "한글 태그"]),
];

test("연도로 묶고 받은 순서를 지킨다", () => {
  assert.deepEqual(
    groupPostsByYear(posts).map(({ year, posts }) => [year, posts.map((p) => p.slug)]),
    [["2026", ["a"]], ["2025", ["b", "c"]], ["2024", ["d"]]],
  );
  assert.deepEqual(groupPostsByYear([]), []);
});

test("날짜에 시간과 시간대가 붙어도 적힌 날짜를 쓴다", () => {
  const late = post("e", "2026-01-01T00:30:00.000+09:00", []);
  assert.equal(groupPostsByYear([late])[0].year, "2026");
  assert.equal(formatMonthDay(late.date), "01.01");
  assert.equal(formatMonthDay("2025-09-22"), "09.22");
  assert.equal(formatFullDate(late.date), "2026.01.01");
});

test("태그로 거른다", () => {
  assert.equal(filterPostsByTag(posts, null).length, 4);
  assert.equal(filterPostsByTag(posts, "").length, 4);
  assert.deepEqual(filterPostsByTag(posts, "한글 태그").map((p) => p.slug), ["d"]);
  assert.deepEqual(filterPostsByTag(posts, "없는태그"), []);
});

test("글이 많은 태그부터, 같으면 먼저 나온 태그부터", () => {
  assert.deepEqual(countTags(posts), [
    { tagName: "front", count: 3 }, { tagName: "recap", count: 2 }, { tagName: "한글 태그", count: 1 },
  ]);
});

test("제목에 이미 들어 있는 설명만 숨긴다", () => {
  assert.equal(isRedundantDescription("2025상반기 회고", "상반기 회고"), true);
  assert.equal(isRedundantDescription("사파리 브라우저 팝업 차단 우회기", "사파리 브라우저 팝업 차단 우회기"), true);
  assert.equal(isRedundantDescription("제목", ""), true);
  assert.equal(isRedundantDescription("CRA → VITE 마이그레이션", "CRA → VITE로 마이그레이션"), false);
});
