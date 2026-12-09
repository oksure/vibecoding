from abc import ABC, abstractmethod


class PaymentMethod(ABC):
    """결제 수단 규격. 새 결제 수단은 이 클래스를 상속해 추가한다."""

    name: str

    @abstractmethod
    def fee(self, amount: int) -> int:
        ...
