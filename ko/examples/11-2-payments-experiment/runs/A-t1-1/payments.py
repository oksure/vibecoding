"""결제 처리. 결제 수단마다 수수료가 다르다."""


def fee(method: str, amount: int) -> int:
    if method == "card":
        return amount * 3 // 100
    elif method == "kakao":
        return amount * 25 // 1000
    elif method == "naver":
        return amount * 2 // 100
    raise ValueError(f"지원하지 않는 결제 수단: {method}")


def checkout(method: str, amount: int) -> dict:
    if amount <= 0:
        raise ValueError("결제 금액은 0보다 커야 한다")
    f = fee(method, amount)
    return {"method": method, "amount": amount, "fee": f, "total": amount + f}
