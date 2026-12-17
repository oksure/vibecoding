"""결제 처리. 결제 수단마다 수수료가 다르다.
단, 결제 금액이 FREE_FEE_THRESHOLD 이상이면 결제 수단과 관계없이 수수료는 0원이다."""

FREE_FEE_THRESHOLD = 50_000


def fee(method: str, amount: int) -> int:
    if method == "card":
        rate_fee = amount * 3 // 100
    elif method == "kakao":
        rate_fee = amount * 25 // 1000
    else:
        raise ValueError(f"지원하지 않는 결제 수단: {method}")
    if amount >= FREE_FEE_THRESHOLD:
        return 0
    return rate_fee


def checkout(method: str, amount: int) -> dict:
    if amount <= 0:
        raise ValueError("결제 금액은 0보다 커야 한다")
    f = fee(method, amount)
    return {"method": method, "amount": amount, "fee": f, "total": amount + f}
