// §12.3.3 둘째 대응: 건너뛴 테스트 수가 기준값보다 많으면 검사를 실패시킨다.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const baseline = JSON.parse(readFileSync("test/skip-baseline.json", "utf8")).skipped;
const run = spawnSync(process.execPath, ["--test", "--test-reporter=tap"], { encoding: "utf8" });
process.stdout.write(run.stdout);
const skipped = Number((run.stdout.match(/^# skipped (\d+)$/m) || [])[1] ?? NaN);
if (run.status !== 0) process.exit(run.status ?? 1);
if (!(skipped <= baseline)) {
  console.error(`건너뛴 테스트 ${skipped}개가 기준값 ${baseline}개보다 많다`);
  process.exit(1);
}
console.log(`건너뛴 테스트 ${skipped}개 (기준값 ${baseline}개 이하)`);
