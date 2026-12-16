from .base import PaymentMethod


class NaverPay(PaymentMethod):
    name = "naver"

    def fee(self, amount: int) -> int:
        return amount * 2 // 100
