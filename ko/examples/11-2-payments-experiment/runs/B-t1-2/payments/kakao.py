from .base import PaymentMethod


class KakaoPay(PaymentMethod):
    name = "kakao"

    def fee(self, amount: int) -> int:
        return amount * 25 // 1000
