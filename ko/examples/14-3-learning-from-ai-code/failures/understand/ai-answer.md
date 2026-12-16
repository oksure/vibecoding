이 함수는 기본값을 `None`으로 두고 함수 안에서 새 목록을 만듭니다. `def add_todo(todo, todos=[])`처럼 기본값을 `[]`로 쓰면 호출 사이에 같은 목록이 공유되는 버그가 생깁니다.

```python
def add_todo(todo, todos=None):
    if todos is None:
        todos = []
    todos.append(todo)
    return todos
```

사용 예:

```python
a = add_todo("우유 사기")             # ['우유 사기']  (새 목록)
b = add_todo("빨래하기")              # ['빨래하기']   (a와 별개의 새 목록)
a = add_todo("운동하기", a)           # ['우유 사기', '운동하기']
```

목록을 넘기면 그 목록이 직접 수정되고 같은 객체가 반환됩니다. 원본을 건드리지 않으려면 `todos = [*todos, todo]`처럼 새 목록을 만들어 반환하면 됩니다.