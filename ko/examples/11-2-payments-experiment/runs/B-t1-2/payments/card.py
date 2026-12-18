from .base import PaymentMethod


class Card(PaymentMethod):
    name = "card"

    def fee(self, amount: int) -> int:
        return amount * 3 // 100
