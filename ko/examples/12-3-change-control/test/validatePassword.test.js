import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePassword } from "../src/validatePassword.js";

test("1.1 8자 미만이면 TOO_SHORT", () => {
  assert.ok(validatePassword("abc1").errors.includes("TOO_SHORT"));
});

test("1.2 숫자가 없으면 NO_DIGIT", () => {
  assert.deepEqual(validatePassword("abcdefgh"), { valid: false, errors: ["NO_DIGIT"] });
});

test("1.3 8자 이상이고 숫자가 있으면 허용", () => {
  assert.deepEqual(validatePassword("abcd1234"), { valid: true, errors: [] });
});

test("1.4 공백이 있으면 HAS_WHITESPACE", () => {
  assert.deepEqual(validatePassword("abcd 1234"), { valid: false, errors: ["HAS_WHITESPACE"] });
});
