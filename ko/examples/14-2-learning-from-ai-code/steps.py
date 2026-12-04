"""§14.2에서 AI가 쓴 top_words로 여섯 단계(기억, 이해, 적용, 분석, 평가, 창안)를 실행한다.

top_words.py는 AI가 쓴 코드를 그대로 저장한 파일이다(prompt.txt, ai-answer.md 참고).
이 파일의 회상, 고친 코드, 검증 기준, 재구현 코드는 본문 설명을 위해 만든 예시다.
이해(설명) 단계는 글로 하는 활동이라 실행할 코드가 없다.
"""

import re
from collections import Counter

from top_words import top_words

ENGLISH = "The quick brown fox jumps over the lazy dog. The dog barks; the fox runs away!"
KOREAN = "AI가 쓴 코드를 읽었다. 코드를 고쳐 보고, AI에게 코드의 이유를 물었다."


# 기억(회상): 코드를 덮고 핵심 줄을 떠올려 적은 예시. 정규식의 +를 빠뜨렸다.
def top_words_recalled(text: str, n: int = 5) -> list[tuple[str, int]]:
    words = re.findall(r"\w", text.lower())
    return Counter(words).most_common(n)


# 분석(원인 찾기와 수정): 동률의 순서를 정하는 곳(most_common)을 찾아, 횟수가 같으면 사전순(가나다순)으로 놓도록 바꾼다.
def top_words_sorted(text: str, n: int = 5) -> list[tuple[str, int]]:
    words = re.findall(r"\w+", text.lower())
    counts = Counter(words)
    return sorted(counts.items(), key=lambda item: (-item[1], item[0]))[:n]


# 평가(검증): 요구사항을 확인할 수 있는 기준으로 바꾼 예시. (이름, 입력, 기대하는 결과)
CHECKS = [
    ("가장 많이 나온 다섯 개를 횟수 순으로", "a a a a a a b b b b b c c c c d d d e e f",
     [("a", 6), ("b", 5), ("c", 4), ("d", 3), ("e", 2)]),
    ("대소문자를 구분하지 않는다", "Hello hello HELLO", [("hello", 3)]),
    ("문장부호를 뺀다", "Hello, world! Hello?", [("hello", 2), ("world", 1)]),
    ("축약형은 한 단어로 센다", "It's fine. It's done.", [("it's", 2), ("fine", 1), ("done", 1)]),
    ("빈 문장은 빈 결과", "", []),
]


# 창안(재구현): 원래 코드를 덮고 Counter와 정규식 없이 다시 짠 예시.
def top_words_mine(text: str, n: int = 5) -> list[tuple[str, int]]:
    counts = {}
    for word in text.lower().split():
        counts[word] = counts.get(word, 0) + 1
    return sorted(counts.items(), key=lambda item: item[1], reverse=True)[:n]


if __name__ == "__main__":
    print("[기억] 덮고 떠올려 적은 줄")
    print("  AI 원래        :", top_words(ENGLISH))
    print("  떠올려 적은 줄 :", top_words_recalled(ENGLISH))

    print("[적용] 한국어 문장 예측")
    print("  top_words      :", top_words(KOREAN))

    print("[분석] 동률이면 사전순으로 고친 코드")
    print("  영어 원래      :", top_words(ENGLISH))
    print("  영어 고친 코드 :", top_words_sorted(ENGLISH))
    print("  한국어 고친 코드:", top_words_sorted(KOREAN))

    print("[평가] 요구사항 검증")
    for name, text, expected in CHECKS:
        actual = top_words(text)
        mark = "통과" if actual == expected else "실패"
        print(f"  {mark}: {name} | 입력 {text!r} | 결과 {actual}")

    print("[창안] 재구현과 같은 입력으로 비교")
    for name, text in [("영어", ENGLISH), ("한국어", KOREAN)]:
        ai, mine = top_words(text), top_words_mine(text)
        print(f"  {name} AI      :", ai)
        print(f"  {name} 재구현  :", mine)
        print(f"  {name} 일치    :", ai == mine)
