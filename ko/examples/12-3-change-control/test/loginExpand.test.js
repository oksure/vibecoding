import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { users } from "../src/signup.js";
import { loginExpand } from "../src/loginExpand.js";

const window = {
  TRIM_DEPLOYED: new Date("2026-11-02T00:00:00Z"),
  TRIM_REVERTED: new Date("2026-11-20T00:00:00Z"),
};

beforeEach(() => users.clear());

test("확장 단계: 버그 기간에 가입한 계정은 끝 공백이 붙은 입력으로도 로그인된다", () => {
  // trim 버그가 저장한 모양: 사용자는 "abcd1234 "를 입력했지만 "abcd1234"가 저장됨
  users.set("affected", { password: "abcd1234", createdAt: new Date("2026-11-10T00:00:00Z") });
  assert.equal(loginExpand("affected", "abcd1234 ", window), true);
});

test("확장 단계: 기간 밖에 가입한 계정에는 두 번째 비교를 적용하지 않는다", () => {
  users.set("other", { password: "abcd1234", createdAt: new Date("2026-11-25T00:00:00Z") });
  assert.equal(loginExpand("other", "abcd1234 ", window), false);
  assert.equal(loginExpand("other", "abcd1234", window), true);
});
