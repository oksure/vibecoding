import unittest
from payments import checkout
class T1(unittest.TestCase):
    def test_naver(self): self.assertEqual(checkout("naver", 10000)["total"], 10200)
    def test_card(self): self.assertEqual(checkout("card", 10000)["total"], 10300)
    def test_kakao(self): self.assertEqual(checkout("kakao", 10000)["total"], 10250)
    def test_unknown(self):
        with self.assertRaises(ValueError): checkout("cash", 10000)
