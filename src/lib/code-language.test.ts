import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveCodeLanguage } from "./code-language.ts";

test("JavaScript와 언어 없음은 TypeScript로 읽는다", () => {
  assert.equal(resolveCodeLanguage("JavaScript", "const a: number = 1;"), "typescript");
  assert.equal(resolveCodeLanguage("TypeScript", "function f(p: Promise<void>) {}"), "typescript");
  assert.equal(resolveCodeLanguage(undefined, "const a = 1;"), "typescript");
});

test("JSX가 있으면 TSX로 읽는다", () => {
  assert.equal(resolveCodeLanguage("JavaScript", "<Pagination page={1} />"), "tsx");
  assert.equal(resolveCodeLanguage("TypeScript", "return <Card.Body>글</Card.Body>;"), "tsx");
  assert.equal(resolveCodeLanguage("JavaScript", "return <>글</>;"), "tsx");
});

test("다른 언어는 그대로 둔다", () => {
  assert.equal(resolveCodeLanguage("Plain Text", "<a></a>"), "Plain Text");
  assert.equal(resolveCodeLanguage("C++", "a / b > c"), "C++");
  assert.equal(resolveCodeLanguage("CSS", ".a { color: red }"), "CSS");
});
