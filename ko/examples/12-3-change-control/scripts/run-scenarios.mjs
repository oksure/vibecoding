// 원고 §12.3의 장면을 이 예시 저장소의 복사본에서 재현하고 logs/에 결과를 남긴다.
// 사용법: node scripts/run-scenarios.mjs   (예시 폴더에서 실행)
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = process.cwd();
mkdirSync(join(root, "logs"), { recursive: true });

function patch(dir, file, from, to) {
  const p = join(dir, file);
  const s = readFileSync(p, "utf8");
  if (!s.includes(from)) throw new Error(`patch target not found in ${file}: ${from}`);
  writeFileSync(p, s.replace(from, to));
}

const DIGIT = String.raw`if (!/\d/.test(password))`;
const WORD = String.raw`if (!/\w/.test(password))`;

const scenarios = [
  { id: "0-baseline", note: "되돌린 뒤의 코드(현재 저장소 그대로)", patches: [] },
  { id: "5-number-check-broken", note: "그림 1의 ⑤: 공백 규칙을 넣다가 숫자 검사 조건이 바뀜(/\d/ -> /\w/)",
    patches: [["src/validatePassword.js", DIGIT, WORD]] },
  { id: "5-skip-instead-of-fix", note: "⑤의 다른 분기: 숫자 검사는 깨진 채로 두고 그 테스트를 건너뜀",
    patches: [["src/validatePassword.js", DIGIT, WORD],
              ["test/validatePassword.test.js", 'test("1.2 숫자가 없으면 NO_DIGIT", () => {',
               'test("1.2 숫자가 없으면 NO_DIGIT", { skip: "일시적으로 비활성화" }, () => {']],
    alsoSkipGate: true },
  { id: "6-trim-bug", note: "그림 1의 ⑥: 2차 구현에서 가입 화면이 입력값 앞뒤 공백을 지움",
    patches: [["src/signup.js", "const password = form.password;", "const password = form.password.trim();"]] },
  { id: "v7-test-on-reverted-code", note: "초고 v7의 회귀 테스트(가입 후 공백 포함 비밀번호로 로그인 성공을 기대)를 되돌린 코드에서 실행",
    extraTest: ["test/v7-signup-login.test.js",
`import { test } from "node:test";
import assert from "node:assert/strict";
import { signup, login } from "../src/signup.js";
test("가입할 때 입력한 비밀번호 그대로 로그인할 수 있다 (v7 원고의 예시)", () => {
  signup({ id: "user1", password: "abcd1234 " });            // 끝에 공백이 딸려 들어간 경우
  assert.equal(login("user1", "abcd1234 "), true);
});
`] },
];

const summary = [];
for (const sc of scenarios) {
  const dir = mkdtempSync(join(tmpdir(), "c123-"));
  cpSync(root, dir, { recursive: true, filter: (src) => !src.includes(`${join(root, "logs")}`) });
  for (const [f, a, b] of sc.patches ?? []) patch(dir, f, a, b);
  if (sc.extraTest) writeFileSync(join(dir, sc.extraTest[0]), sc.extraTest[1]);
  const run = spawnSync(process.execPath, ["--test", "--test-reporter=spec"], { cwd: dir, encoding: "utf8" });
  let out = `# ${sc.id}\n# ${sc.note}\n# node ${process.version}, ${new Date().toISOString()}\n$ node --test\n${run.stdout}${run.stderr}\n# exit code: ${run.status}\n`;
  const pick = (k) => Number((run.stdout.match(new RegExp(String.raw`ℹ ${k} (\d+)`)) || [])[1]);
  const row = { scenario: sc.id, pass: pick("pass"), fail: pick("fail"), skipped: pick("skipped"), exit: run.status };
  if (sc.alsoSkipGate) {
    const gate = spawnSync(process.execPath, ["scripts/check-skips.mjs"], { cwd: dir, encoding: "utf8" });
    out += `\n$ node scripts/check-skips.mjs\n${gate.stdout.split("\n").filter((l) => l.startsWith("# ")).join("\n")}\n${gate.stderr}# exit code: ${gate.status}\n`;
    row.skipGateExit = gate.status;
  }
  // 로그에 실행한 PC의 임시 폴더 경로가 남지 않게 지운다
  const esc = (p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const fileUrl = "file:///" + dir.replace(/\\/g, "/");
  out = out.replace(new RegExp(esc(fileUrl), "g"), "file:///<repo>")
           .replace(new RegExp(esc(dir), "g"), "<repo>");
  writeFileSync(join(root, "logs", `${sc.id}.txt`), out);
  summary.push(row);
  rmSync(dir, { recursive: true, force: true });
}
writeFileSync(join(root, "logs", "summary.json"), JSON.stringify({ node: process.version, platform: process.platform, scenarios: summary }, null, 2) + "\n");
console.table(summary);
