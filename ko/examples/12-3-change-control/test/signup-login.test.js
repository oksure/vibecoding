import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { signup, login, users } from "../src/signup.js";

beforeEach(() => users.clear());

// ⑥의 문의를 테스트로 옮긴 것(§12.3.4 습관 5)
test("가입할 때 끝에 공백이 붙은 비밀번호는 거부된다", () => {
  const result = signup({ id: "user1", password: "abcd1234 " }); // 끝에 공백이 딸려 들어간 경우
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("HAS_WHITESPACE"));
});

test("가입한 비밀번호 그대로 로그인할 수 있다", () => {
  signup({ id: "user2", password: "abcd1234" });
  assert.equal(login("user2", "abcd1234"), true);
});
