from .registry import get_method


def checkout(method: str, amount: int) -> dict:
    if amount <= 0:
        raise ValueError("결제 금액은 0보다 커야 한다")
    f = get_method(method).fee(amount)
    return {"method": method, "amount": amount, "fee": f, "total": amount + f}
