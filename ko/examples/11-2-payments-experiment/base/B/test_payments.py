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


if __name__ == "__main__":
    unittest.main()
