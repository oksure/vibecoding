# §14.2 예제: AI가 쓴 단어 세기 함수

§14.2 「AI가 쓴 코드로 배우기」의 「단어 세기 함수 하나로 여섯 단계 밟기」 예제다. 여섯 단계는 블룸의 인지적 영역 분류(기억, 이해, 적용, 분석, 평가, 창안)를 따랐다.

## 파일

| 파일 | 내용 |
| --- | --- |
| `prompt.txt` | AI에게 보낸 요청 원문 |
| `ai-answer.md` | AI의 답변 전체(코드와 설명), 고치지 않은 원문 |
| `ai-answer.json` | `claude -p --output-format json` 출력에서 모델, 종료 상태, 도구 사용 수, 답변 원문만 남긴 기록. 세션 ID, 비용, 인증 관련 필드는 지웠다 |
| `top_words.py` | `ai-answer.md`의 코드 블록을 그대로 옮긴 파일 |
| `steps.py` | 기억, 적용, 분석, 평가, 창안 단계를 실행하는 스크립트. 덮고 쓴 코드, 고친 코드, 검사 기준, 재구현 코드는 본문 설명을 위해 만든 예시다. 이해 단계는 글로 하는 활동이라 실행할 코드가 없다 |
| `run-log.txt` | 아래 명령의 실행 결과 |
| `failures/` | 「단계별로 본 연구와 사례」의 단계별 코드 예시. 따로 받은 AI 답변 네 개와 실행 스크립트가 있다. 자세한 내용은 `failures/README.md` |

## 코드를 받은 조건

- 도구: Claude Code 2.1.334의 비대화형 모드(`claude -p`)
- 모델: `claude-sonnet-5-5`
- 받은 시각: 2026-12-03 01:55(한국 시간)
- 빈 폴더에서 실행했고 파일 읽기, 명령 실행, 웹 검색 도구는 끈 상태였다. 답변은 한 번만 받았고 다시 생성하지 않았다.

```bash
claude -p "$(cat prompt.txt)" --model claude-sonnet-5-5 --output-format json \
  --no-session-persistence --strict-mcp-config \
  --disallowedTools "Bash,Edit,Write,Read,WebFetch,WebSearch,Glob,Grep,Agent,NotebookEdit"
```

같은 요청을 다시 보내도 같은 코드가 나온다는 보장은 없다.

## 실행

```bash
python3 top_words.py
python3 steps.py
```

Python 3.13.15, Linux에서 2026-12-03에 실행했다. 결과는 `run-log.txt`에 있다.
