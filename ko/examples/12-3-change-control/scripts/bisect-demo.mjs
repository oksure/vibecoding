// §12.3.1의 git bisect 예시를 실제로 돌려 본다.
// 임시 폴더에 커밋 1,001개짜리 저장소를 만들고, 그중 하나에서 숫자 검사를 깨뜨린 뒤
// git bisect가 몇 번 만에 그 커밋을 찾는지 센다.
// 실행: node scripts/bisect-demo.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const TOTAL = 1000; // 정상 커밋 다음에 쌓인 커밋 수
const BROKEN_AT = 637; // 숫자 검사를 깨뜨린 커밋
const dir = mkdtempSync(join(tmpdir(), "bisect-demo-"));
const git = (args, input) =>
  execFileSync("git", args, { cwd: dir, input, encoding: "utf8" }).trim();

const source = (n) => `// 변경 ${n}
export const hasDigit = (pw) => ${n >= BROKEN_AT ? "/\\w/" : "/\\d/"}.test(pw);
`;
const check = `import { hasDigit } from "./check.mjs";
process.exit(hasDigit("abcdefgh") ? 1 : 0); // 숫자가 없는데 통과하면 실패
`;
const data = (s) => `data ${Buffer.byteLength(s)}\n${s}\n`;

let stream = "";
for (let n = 0; n <= TOTAL; n++) {
  stream += `commit refs/heads/main\ncommitter demo <demo@example.com> ${1790000000 + n} +0900\n`;
  stream += data(`변경 ${n}`);
  stream += `M 100644 inline check.mjs\n${data(source(n))}`;
  if (n === 0) stream += `M 100644 inline test.mjs\n${data(check)}`;
}

try {
  git(["init", "-q", "-b", "main"]);
  git(["fast-import", "--quiet"], stream);
  git(["reset", "-q", "--hard", "main"]);
  const good = git(["rev-list", "--max-parents=0", "main"]);

  console.log(git(["--version"]), "/ node", process.version);
  console.log(`정상 커밋 뒤에 쌓인 커밋: ${git(["rev-list", "--count", `${good}..main`])}개`);
  git(["bisect", "start"]);
  git(["bisect", "bad"]);
  console.log(git(["bisect", "good", good]));
  const out = git(["bisect", "run", "node", "test.mjs"]);
  const runs = out.split("\n").filter((l) => /^running /.test(l)).length;
  console.log(`검사를 돌린 횟수: ${runs}번`);
  console.log(`찾은 커밋: ${git(["log", "-1", "--format=%s", "refs/bisect/bad"])} (깨뜨린 커밋: 변경 ${BROKEN_AT})`);
  git(["bisect", "reset"]);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
