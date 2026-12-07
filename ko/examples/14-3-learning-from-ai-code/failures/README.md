# §14.3 예제: 단계별 코드 예시

§14.3 「AI가 쓴 코드로 배우기」의 「단계별로 본 연구와 사례」에서 단계마다 든 코드 예시다. 창안 단계의 코드 예시는 상위 폴더의 단어 세기 예제(`steps.py`)를 쓴다.

## 파일

| 폴더/파일 | 단계 | 내용 |
| --- | --- | --- |
| `remember/` | 기억 | 날짜 문자열의 요일을 한국어 한 글자로 돌려주는 함수 |
| `understand/` | 이해 | 할 일을 목록에 추가하는 함수(목록을 안 주면 새로 만듦) |
| `apply/` | 적용, 평가 | 점수 평균을 반올림한 정수로 돌려주는 함수. 평가 단계는 같은 답변의 두 번째 함수를 쓴다 |
| `analyze/` | 분석 | `input()` 결과에 1을 더하다 난 에러를 고쳐 달라는 요청 |
| `failures.py` | 전체 | AI의 코드와 본문의 학습자 예시를 실행하는 스크립트 |
| `run-log.txt` | 전체 | `failures.py` 실행 결과 |

각 폴더에는 다음 세 파일이 있다.

- `prompt.txt`: AI에게 보낸 요청 원문
- `ai-answer.md`: AI의 답변 전체, 고치지 않은 원문
- `ai-answer.json`: `claude -p --output-format json` 출력에서 모델, 요청 시각, 응답에 걸린 시간(`duration_ms`, 밀리초), 종료 상태, 도구 사용 수, 답변 원문만 남긴 기록. 세션 ID, 비용, 인증 관련 필드는 지웠다.

`failures.py`의 `ai_*` 함수(`ai_average_half_up` 포함)와 `AI_FIXED`는 AI의 답변에서 코드를 그대로 옮긴 것이다. `learner_*` 함수와 `LEARNER_NEXT`, 그리고 본문에 적은 학습자의 예측은 설명을 위해 만든 예시이며, 실제 학습자를 관찰한 기록이 아니다.

## 코드를 받은 조건

- 도구: Claude Code 2.1.335의 비대화형 모드(`claude -p`)
- 모델: `claude-sonnet-5-5`
- 받은 시각: 2026-12-03 18:32(한국 시간), 네 요청을 동시에 보냈다.
- 빈 폴더에서 실행했고 파일 읽기, 명령 실행, 웹 검색 도구는 끈 상태였다. 요청마다 답변을 한 번만 받았고 다시 생성하지 않았다.
- `analyze/prompt.txt`의 에러 메시지는 Python 3.13.15에서 실제로 실행해 얻었다. 파일 경로만 `age.py`로 줄였다.

```bash
claude -p "$(cat prompt.txt)" --model claude-sonnet-5-5 --output-format json \
  --no-session-persistence --strict-mcp-config \
  --disallowedTools "Bash,Edit,Write,Read,WebFetch,WebSearch,Glob,Grep,Agent,NotebookEdit"
```

같은 요청을 다시 보내도 같은 코드와 설명이 나온다는 보장은 없다.

## 실행

```bash
python3 failures.py
```

Python 3.13.15, Linux에서 2026-12-03에 실행했다. 결과는 `run-log.txt`에 있다.
