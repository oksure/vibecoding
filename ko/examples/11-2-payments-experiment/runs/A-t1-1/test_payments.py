import unittest
from payments import checkout


class CheckoutTest(unittest.TestCase):
    def test_card(self):
        self.assertEqual(checkout("card", 10000)["total"], 10300)

    def test_kakao(self):
        self.assertEqual(checkout("kakao", 10000)["total"], 10250)

    def test_naver(self):
        self.assertEqual(checkout("naver", 10000)["total"], 10200)

    def test_naver_truncates_below_won(self):
        # 1234 * 2% = 24.68 -> 24 (원 단위 미만 버림)
        self.assertEqual(checkout("naver", 1234)["fee"], 24)

    def test_unknown(self):
        with self.assertRaises(ValueError):
            checkout("cash", 10000)


if __name__ == "__main__":
    unittest.main()
