import unittest
from payments import checkout


class CheckoutTest(unittest.TestCase):
    def test_card(self):
        self.assertEqual(checkout("card", 10000)["total"], 10300)

    def test_kakao(self):
        self.assertEqual(checkout("kakao", 10000)["total"], 10250)

    def test_naver(self):
        self.assertEqual(checkout("naver", 10000)["total"], 10200)

    def test_naver_fee_truncates(self):
        # 1999 * 2% = 39.98 -> 39 (원 단위 미만 버림)
        self.assertEqual(checkout("naver", 1999)["fee"], 39)

    def test_unknown(self):
        with self.assertRaises(ValueError):
            checkout("cash", 10000)


if __name__ == "__main__":
    unittest.main()
