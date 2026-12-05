```python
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
```

**동작 방식**
- `text.lower()`로 대소문자를 통일합니다.
- `re.findall(r"\w+", ...)`는 문자·숫자·밑줄로 이루어진 덩어리만 뽑아내므로 문장부호가 자연스럽게 빠집니다. 한글도 `\w`에 포함되어 한국어 문장에도 동작합니다.
- `Counter.most_common(n)`이 `(단어, 횟수)` 튜플을 횟수 내림차순으로 돌려줍니다. 횟수가 같으면 먼저 등장한 단어가 앞에 옵니다.

**참고**
- `it's` 같은 축약형은 `it`과 `s`로 갈라집니다. 하나의 단어로 유지하고 싶으면 정규식을 `r"[\w']+"`로 바꾸세요.
- 한국어는 조사가 붙은 채로 하나의 단어로 취급됩니다(예: "나는", "나를"은 서로 다른 단어). 형태소 분석이 필요하면 별도의 라이브러리(예: KoNLPy)가 필요합니다.