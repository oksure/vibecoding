import unittest
from payments import checkout
class T2(unittest.TestCase):
    def test_waived_card(self): self.assertEqual(checkout("card", 50000)["fee"], 0)
    def test_waived_kakao(self): self.assertEqual(checkout("kakao", 80000)["total"], 80000)
    def test_below(self): self.assertEqual(checkout("card", 49999)["fee"], 1499)
    def test_kakao_small(self): self.assertEqual(checkout("kakao", 10000)["total"], 10250)
    def test_unknown(self):
        with self.assertRaises(ValueError): checkout("cash", 50000)
