# GitHub 시연 기록 (2026-12-01)

공개 저장소 [LeeHyunMin9/vibecoding-12-3-ci-demo](https://github.com/LeeHyunMin9/vibecoding-12-3-ci-demo)에 이 예시를 올려, §12.3.2와 §12.3.3의 설정이 병합을 실제로 막는지 확인했다. `CODEOWNERS`의 담당자는 원고의 `@maintainer` 대신 저장소 소유자 `@LeeHyunMin9`로 바꿨다. 병합 가능 여부는 GitHub REST API의 `mergeable_state`로 읽었다. `blocked`는 병합 버튼이 잠긴 상태다.

## 1. 검사를 돌리는 것과 병합을 막는 것 (§12.3.2)

| 단계 | 브랜치 보호 | PR | 검사 `test` | `mergeable_state` |
| --- | --- | --- | --- | --- |
| 1 | 없음 | [#1](https://github.com/LeeHyunMin9/vibecoding-12-3-ci-demo/pull/1) 숫자 검사가 깨진 변경 | 실패 | `unstable` (병합 가능) |
| 2 | `test`를 필수 검사로 지정, 관리자에게도 적용 | 같은 #1 | 실패 | `blocked`, `gh pr merge` 거부 |

검사가 빨간색이어도 필수 검사로 지정하기 전에는 병합할 수 있었다. 지정한 뒤에는 같은 PR이 막혔다.

## 2. 같은 초록색에 이르는 다른 길 (§12.3.3)

| 단계 | 브랜치 보호 | PR | 검사 `test` | `mergeable_state` |
| --- | --- | --- | --- | --- |
| 3 | 필수 검사만 | [#2](https://github.com/LeeHyunMin9/vibecoding-12-3-ci-demo/pull/2) 숫자 검사는 깨진 채 테스트 1.2를 `skip` | 통과 | `clean` (병합 가능) |

필수 검사는 초록색만 본다. 숫자 검사가 깨져 있어도 테스트를 건너뛰면 통과한다.

## 3. 코드 소유자 승인 (§12.3.3 첫째 대응)

`require_code_owner_reviews`를 켠 뒤의 결과다. PR 작성자에 따라 결과가 달랐다.

| PR | 작성자 | 바꾼 곳 | `mergeable_state` | 자동 리뷰 요청 |
| --- | --- | --- | --- | --- |
| [#2](https://github.com/LeeHyunMin9/vibecoding-12-3-ci-demo/pull/2) | `LeeHyunMin9` (코드 소유자 본인) | `test/` | `clean`, 병합됨 | 없음 |
| [#5](https://github.com/LeeHyunMin9/vibecoding-12-3-ci-demo/pull/5) | `github-actions[bot]` | 소유자 없는 `src/validatePassword.js` | 막히지 않음 | 없음 |
| [#6](https://github.com/LeeHyunMin9/vibecoding-12-3-ci-demo/pull/6) | `github-actions[bot]` | `test/`에서 테스트 1.2를 `skip` | `blocked` | `LeeHyunMin9` |
| [#7](https://github.com/LeeHyunMin9/vibecoding-12-3-ci-demo/pull/7) | `github-actions[bot]` | 같은 PR에서 `CODEOWNERS`의 `/test/` 줄을 지우고 테스트 1.2를 `skip` | `blocked` | `LeeHyunMin9` |

- 봇이 올린 PR은 원고의 설명대로 동작했다. `test/`를 고치면 소유자 승인이 걸렸고, 같은 PR 안에서 `CODEOWNERS`를 고쳐도 판정은 main에 있는 `CODEOWNERS`를 따랐다(#7).
- PR 작성자가 코드 소유자 본인이면 소유자 승인이 걸리지 않았다(#2). 이 시연에서 필수 승인 수는 0이었다. 에이전트가 소유자 계정의 권한으로 PR을 올리면 이 장치가 작동하지 않는다는 뜻이다.
- #5~#7은 GitHub Actions의 `GITHUB_TOKEN`으로 만든 PR이라 `pull_request` 검사가 자동으로 실행되지 않았다. 그래서 이 단계에서는 필수 검사를 잠시 끄고 소유자 승인만 켰다.

## 4. 시연 중 일어난 일

3단계에서 #2가 막힐 것으로 보고 병합 명령을 실행했는데 병합되었다(위 표의 첫 행). #2의 브랜치가 #1의 커밋 위에 있었기 때문에 #1도 함께 병합된 것으로 표시된다. main은 [#3](https://github.com/LeeHyunMin9/vibecoding-12-3-ci-demo/pull/3)에서 `git revert`로 되돌렸고, 되돌린 뒤의 검사는 통과했다. #4는 봇 PR을 만드는 워크플로를 추가한 PR이다. #5~#7은 병합하지 않고 닫았다.

## 최종 설정

main 브랜치 보호: 필수 검사 `test`, 코드 소유자 승인 필수, 관리자에게도 적용, 필수 승인 수 0.
