import assert from "node:assert/strict";
import { test } from "node:test";
import { parseHslTriplet, placeShapes } from "./halftone.ts";

const near = (a: number, b: number, e = 0.01) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);

test("CSS 변수의 HSL을 RGB로 바꾼다", () => {
  assert.deepEqual(parseHslTriplet("0 0% 100%"), [1, 1, 1]);
  [0.487, 0.231, 0.929].forEach((v, i) => near(parseHslTriplet(" 262 83% 58% ")[i], v));
});

test("넓은 화면에서는 화면이 아니라 본문 폭을 기준으로 놓는다", () => {
  const at = (width: number, contentLeft: number) =>
    placeShapes({ width, height: 900, contentLeft, contentWidth: 1280, headlineTop: 180 });
  const laptop = at(1440, 80);
  near(laptop.gap, 12.203);
  near(laptop.radius, 256);
  near(laptop.home.x, 1104);
  near(laptop.home.y, 387);
  near(at(2560, 640).home.x - 640, laptop.home.x - 80);
});

test("900px 이하에서는 문장 위 빈 곳에 놓는다", () => {
  const phone = placeShapes({ width: 390, height: 844, contentLeft: 20, contentWidth: 350, headlineTop: 320 });
  near(phone.gap, 8.5);
  near(phone.radius, 107.25);
  near(phone.home.x, 202.8);
  near(phone.home.y, 192);
});
