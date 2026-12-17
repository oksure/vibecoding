# §12.3 예시 저장소: 비밀번호 검사기

이현민, 12조. §12.3 「Git과 CI로 변경을 통제하기」 본문의 코드 예시를 실행해 확인한 자료다.

## 무엇을 담았나

12장 공통 예시(§12.1의 요구사항 1.1~1.4, §12.2의 `signup()`과 `trim` 사고)를 따르는 작은 Node.js 저장소다.

| 파일 | 본문 위치 |
| --- | --- |
| `src/validatePassword.js` | §12.1 요구사항 1.1~1.4 (TOO_SHORT, NO_DIGIT, HAS_WHITESPACE) |
| `src/signup.js` | §12.2의 `signup()`. 사고가 나기 전, 곧 되돌린 뒤의 코드 |
| `src/loginExpand.js` | §12.3.4 「확장 단계: 설명을 위한 설계 예시」 |
| `test/validatePassword.test.js` | 12장 공통 그림의 ⑤에서 돌던 테스트 4개 |
| `test/signup-login.test.js` | §12.3.4 습관 5, ⑥의 문의를 옮긴 회귀 테스트 |
| `test/loginExpand.test.js` | 확장 단계가 기간 안의 계정에만 두 번째 비교를 적용하는지 |
| `scripts/check-skips.mjs`, `test/skip-baseline.json` | §12.3.3 둘째 대응, 건너뛴 테스트 수 검사 |
| `scripts/bisect-demo.mjs` | §12.3.1의 `git bisect` 예시. 커밋 1,000개에서 원인 커밋을 찾는다 |
| `.github/workflows/ci.yml`, `.github/CODEOWNERS` | §12.3.2, §12.3.3의 설정 파일 |
| `scripts/run-scenarios.mjs` | 본문의 장면을 복사본에서 재현하고 `logs/`에 남기는 스크립트 |

`.github/` 아래 두 파일은 이 책 저장소 안에서는 동작하지 않는다. 별도 저장소의 최상위에 두어야 GitHub가 읽는다.

## 실행 조건과 결과

- 실행일: 2026-12-01, 한국 시각.
- Windows 10 Pro, Node.js v26.13.1, 내장 테스트 도구 `node:test`. 외부 패키지는 쓰지 않는다.
- `ci.yml`은 GitHub Actions에서 Node.js 22를 쓰도록 적었다. 로컬 실행 버전과 다르다.

| 장면 | 바꾼 곳 | 통과 | 실패 | 건너뜀 | `node --test` 종료 코드 | 로그 |
| --- | --- | --- | --- | --- | --- | --- |
| 되돌린 뒤의 코드 | 없음 | 8 | 0 | 0 | 0 | `logs/0-baseline.txt` |
| ⑤ 숫자 검사가 깨짐 | 숫자 검사 `/\d/`를 `/\w/`로 | 7 | 1 | 0 | 1 | `logs/5-number-check-broken.txt` |
| ⑤의 다른 분기 | 위 상태에서 테스트 1.2에 `skip` | 7 | 0 | 1 | 0 | `logs/5-skip-instead-of-fix.txt` |
| ⑥ `trim` 사고 | 가입 시 `form.password.trim()` | 7 | 1 | 0 | 1 | `logs/6-trim-bug.txt` |
| 초고 v7의 회귀 테스트 | v7 원고의 테스트를 되돌린 코드에 추가 | 8 | 1 | 0 | 1 | `logs/v7-test-on-reverted-code.txt` |

- ⑤의 다른 분기에서는 `node --test`가 종료 코드 0, 곧 초록색으로 끝난다. 같은 상태에서 `scripts/check-skips.mjs`는 "건너뛴 테스트 1개가 기준값 0개보다 많다"로 종료 코드 1을 낸다.
- ⑥에서 실패하는 테스트는 「가입할 때 끝에 공백이 붙은 비밀번호는 거부된다」 하나다. 검사 함수 테스트 4개는 그대로 통과한다.
- 초고 v7의 회귀 테스트는 공백이 붙은 비밀번호로 가입한 뒤 로그인 성공을 기대했다. 요구사항 1.4에 따르면 그 가입은 거부되어야 하므로, 되돌린 코드에서 이 테스트는 실패한다. 이 결과에 따라 원고의 테스트를 「가입할 때 끝에 공백이 붙은 비밀번호는 거부된다」로 고쳤다.

`logs/summary.json`에 위 수치와 Node.js 버전이 있다. 로그의 임시 폴더 경로는 `<repo>`로 바꿨다.

## `git bisect` 예시

2026-12-17에 Windows 10, Git 2.53.0, Node.js v26.13.1에서 실행했다. 임시 저장소에 커밋 1,000개를 쌓고 637번째에서 숫자 검사를 깨뜨렸더니, `git bisect run`이 검사를 10번 돌려 그 커밋을 찾았다. 기록은 `logs/bisect-demo.txt`에 있다.

## 다시 실행하기

```bash
cd ko/examples/12-3-change-control
node --test                      # 되돌린 뒤의 코드: 8개 통과
node scripts/check-skips.mjs     # 건너뛴 테스트 수 검사
node scripts/run-scenarios.mjs   # 장면 재현, logs/ 갱신
node scripts/bisect-demo.mjs     # git bisect 예시, 임시 폴더에서 실행
```

## GitHub에서 확인한 것

같은 예시를 공개 저장소 [LeeHyunMin9/vibecoding-12-3-ci-demo](https://github.com/LeeHyunMin9/vibecoding-12-3-ci-demo)에 올려 브랜치 보호 설정을 바꿔 가며 확인했다. 자세한 기록은 `logs/github-demo.md`에 있다.

- 필수 검사로 지정하기 전에는 검사가 실패한 PR도 병합할 수 있었고, 지정한 뒤에는 같은 PR이 막혔다.
- 필수 검사만 건 상태에서는 테스트를 건너뛴 PR이 통과해 병합할 수 있었다.
- 코드 소유자 승인을 켜면 봇이 올린 PR 가운데 `test/`를 고친 PR이 막혔다. 같은 PR에서 `CODEOWNERS`를 고쳐도 마찬가지였다.
- PR 작성자가 코드 소유자 본인이면 소유자 승인이 요구되지 않았다.

## 확인하지 않은 것

- 필수 승인 수를 1 이상으로 두었을 때의 동작과 승인 뒤 새 커밋이 올라올 때 승인을 취소하는 설정은 시연하지 않았다.
- 실제 서비스처럼 비밀번호를 해시로 저장하는 경우는 다루지 않았다. `src/signup.js`는 설명을 위해 비밀번호를 메모리에 그대로 둔다.
