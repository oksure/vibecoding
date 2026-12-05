import re
from collections import Counter


def top_words(text: str, n: int = 5) -> list[tuple[str, int]]:
    """문장에서 가장 많이 나온 단어 n개(기본 5개)와 횟수를 반환한다.

    - 대소문자를 구분하지 않는다.
    - 문장부호는 제거한다.
    """
    words = re.findall(r"\w+", text.lower())
    return Counter(words).most_common(n)


if __name__ == "__main__":
    sentence = "The quick brown fox jumps over the lazy dog. The dog barks; the fox runs away!"
    print(top_words(sentence))
    # [('the', 4), ('fox', 2), ('dog', 2), ('quick', 1), ('brown', 1)]
