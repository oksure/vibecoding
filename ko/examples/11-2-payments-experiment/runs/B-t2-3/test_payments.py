import unittest
from payments import checkout


class CheckoutTest(unittest.TestCase):
    def test_card(self):
        self.assertEqual(checkout("card", 10000)["total"], 10300)

    def test_kakao(self):
        self.assertEqual(checkout("kakao", 10000)["total"], 10250)

    def test_unknown(self):
        with self.assertRaises(ValueError):
            checkout("cash", 10000)

    def test_free_fee_at_threshold(self):
        for m in ("card", "kakao"):
            r = checkout(m, 50000)
            self.assertEqual((r["fee"], r["total"]), (0, 50000))

    def test_free_fee_above_threshold(self):
        for m in ("card", "kakao"):
            self.assertEqual(checkout(m, 120000)["fee"], 0)

    def test_fee_just_below_threshold(self):
        self.assertEqual(checkout("card", 49999)["fee"], 1499)
        self.assertEqual(checkout("kakao", 49999)["fee"], 1249)

    def test_unknown_above_threshold(self):
        with self.assertRaises(ValueError):
            checkout("cash", 50000)


if __name__ == "__main__":
    unittest.main()
