from .registry import get_method

# 이 금액 이상 결제 시 결제 수단과 관계없이 수수료 면제
FEE_FREE_THRESHOLD = 50_000


def checkout(method: str, amount: int) -> dict:
    if amount <= 0:
        raise ValueError("결제 금액은 0보다 커야 한다")
    payment_method = get_method(method)
    f = 0 if amount >= FEE_FREE_THRESHOLD else payment_method.fee(amount)
    return {"method": method, "amount": amount, "fee": f, "total": amount + f}
