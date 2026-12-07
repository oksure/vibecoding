"""§14.3 「단계별로 본 연구와 사례」의 코드 예시를 실행한다.

ai_* 함수와 AI_FIXED는 각 폴더의 ai-answer.md에 있는 AI의 코드를 그대로 옮긴 것이다.
learner_* 함수, LEARNER_NEXT, 학습자의 예측은 본문 설명을 위해 만든 예시다.
"""

import io
import sys
from datetime import date


# 기억 (remember/ai-answer.md)
WEEKDAYS_KO = "월화수목금토일"


def ai_korean_weekday(date_str: str) -> str:
    """'YYYY-MM-DD' 형식 날짜 문자열의 요일을 한국어 한 글자로 반환."""
    return WEEKDAYS_KO[date.fromisoformat(date_str).weekday()]


# 일주일 뒤 빈 파일에서 다시 짠 예시. 요일 문자열을 달력 순서(일요일부터)로 적었다.
def learner_korean_weekday(date_str: str) -> str:
    return "일월화수목금토"[date.fromisoformat(date_str).weekday()]


# 이해 (understand/ai-answer.md)
def ai_add_todo(todo, todos=None):
    if todos is None:
        todos = []
    todos.append(todo)
    return todos


# 몇 주 뒤 다른 프로그램에서 비슷한 함수를 짧게 쓴 예시.
def learner_add_tag(tag, tags=[]):
    tags.append(tag)
    return tags


# 적용 (apply/ai-answer.md의 첫 번째 코드)
def ai_average(scores):
    return round(sum(scores) / len(scores))


# 평가 (apply/ai-answer.md의 두 번째 코드). AI가 사사오입이 필요할 때 쓰라고 덧붙인 함수다.
def ai_average_half_up(scores):
    return int(sum(scores) / len(scores) + 0.5)


# 분석 (analyze/ai-answer.md의 첫 번째 코드와 그 뒤의 예시)
AI_FIXED = '''age = int(input("나이를 입력하세요: "))
print("내년 나이:", age + 1)
'''

LEARNER_NEXT = '''a = input("첫 번째 수: ")
b = input("두 번째 수: ")
print("합:", a + b)
'''


def run_with_input(source: str, typed: str) -> str:
    """source를 실행하면서 typed를 키보드 입력처럼 넣고, 화면 출력을 돌려준다."""
    old_in, old_out = sys.stdin, sys.stdout
    sys.stdin, sys.stdout = io.StringIO(typed), io.StringIO()
    try:
        exec(source, {})
        return sys.stdout.getvalue()
    finally:
        sys.stdin, sys.stdout = old_in, old_out


if __name__ == "__main__":
    print("[기억]")
    for day in ["2026-12-03", "2026-12-07"]:
        print(f"  {day}  AI: {ai_korean_weekday(day)}  다시 짠 코드: {learner_korean_weekday(day)}")

    print("[이해]")
    a = ai_add_todo("우유 사기")
    b = ai_add_todo("빨래하기")
    print("  AI 코드      :", a, b)
    a = learner_add_tag("파이썬")
    b = learner_add_tag("요리")
    print("  다시 짠 코드 :", a, b, "a is b:", a is b)

    print("[적용]")
    for scores in [[80, 87], [80, 85]]:
        mean = sum(scores) / len(scores)
        print(f"  {scores}  평균 {mean}  average() = {ai_average(scores)}")

    print("[분석]")
    print("  AI가 고친 코드, 20 입력:", repr(run_with_input(AI_FIXED, "20\n")))
    print("  다음 날 짠 코드, 3과 4 입력:", repr(run_with_input(LEARNER_NEXT, "3\n4\n")))

    print("[평가] AI가 준 두 함수를 같은 입력으로 비교")
    for scores in [[80, 85], [80, 87], [-1, -1, 0], []]:
        row = []
        for name, fn in [("round 버전", ai_average), ("+0.5 버전", ai_average_half_up)]:
            try:
                row.append(f"{name} = {fn(scores)}")
            except Exception as e:
                row.append(f"{name} = {type(e).__name__}")
        print(f"  {str(scores):10}", "  ".join(row))
