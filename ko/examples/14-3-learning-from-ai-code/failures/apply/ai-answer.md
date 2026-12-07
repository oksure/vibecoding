```python
def average(scores):
    return round(sum(scores) / len(scores))
```

참고: 파이썬의 `round`는 반올림 시 "가장 가까운 짝수"로 처리합니다(예: `round(2.5) == 2`). 일반적인 사사오입(2.5 → 3)이 필요하면 아래를 쓰세요.

```python
def average(scores):
    return int(sum(scores) / len(scores) + 0.5)
```

(점수가 음수가 아니라는 전제이며, 빈 리스트는 `ZeroDivisionError`가 납니다.)