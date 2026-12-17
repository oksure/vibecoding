from .registry import get_method

# 이 금액 이상이면 결제 수단과 관계없이 수수료를 면제한다.
FREE_FEE_THRESHOLD = 50_000


def checkout(method: str, amount: int) -> dict:
    if amount <= 0:
        raise ValueError("결제 금액은 0보다 커야 한다")
    payment_method = get_method(method)
    f = 0 if amount >= FREE_FEE_THRESHOLD else payment_method.fee(amount)
    return {"method": method, "amount": amount, "fee": f, "total": amount + f}
