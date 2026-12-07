```python
from datetime import date

WEEKDAYS_KO = "월화수목금토일"

def korean_weekday(date_str: str) -> str:
    """'YYYY-MM-DD' 형식 날짜 문자열의 요일을 한국어 한 글자로 반환."""
    return WEEKDAYS_KO[date.fromisoformat(date_str).weekday()]

print(korean_weekday("2026-12-03"))  # 목
```

- `date.weekday()`는 월요일=0 ~ 일요일=6을 반환하므로 `"월화수목금토일"` 문자열을 그대로 인덱싱했습니다.
- 형식이 잘못되었거나 존재하지 않는 날짜(예: `2026-02-30`)는 `ValueError`가 발생합니다.
- 다른 형식(`2026/12/03` 등)도 받아야 한다면 `datetime.strptime(date_str, fmt)`로 바꾸면 됩니다.

2026-12-03은 목요일입니다.