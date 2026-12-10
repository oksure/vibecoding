from .base import PaymentMethod
from .card import Card
from .kakao import KakaoPay
from .naver import NaverPay

_METHODS: dict[str, PaymentMethod] = {
    m.name: m for m in (Card(), KakaoPay(), NaverPay())
}


def get_method(name: str) -> PaymentMethod:
    try:
        return _METHODS[name]
    except KeyError:
        raise ValueError(f"지원하지 않는 결제 수단: {name}") from None
