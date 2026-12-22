import json
import unittest
from pathlib import Path

from vocabulary import sources, vocabulary


class VocabularyTests(unittest.TestCase):
    def test_existing_entries(self):
        found = set()
        for path in (Path(__file__).resolve().parents[1] / "data/days").glob("*.json"):
            day = json.loads(path.read_text(encoding="utf-8"))
            text = dict(sources(day))
            for key, rows in vocabulary(day).items():
                for group, word, form, offset in rows:
                    raw = text[key].encode("utf-16-le")
                    self.assertTrue(raw[offset * 2:].decode("utf-16-le").startswith(form))
                    found.add((group, word, form))
        for row in [
            ("adv", "ゆっくり", "ゆっくり"),
            ("godan", "歩《ある》く", "歩きました"),
            ("ichidan", "上《あ》げる", "上げました"),
            ("irregular", "来《く》る", "来ました"),
            ("i", "赤《あか》い", "赤い"),
            ("na", "きれい", "きれいでした"),
        ]:
            self.assertIn(row, found)

    def test_future_day(self):
        day = dict(caption="大阪駅", japanese_level="N5", text_ja="🍞 もう食べました。",
                   readings={}, furigana=[])
        self.assertEqual(vocabulary(day), {
            "N5": [("adv", "もう", "もう", 3), ("ichidan", "食《た》べる", "食べました", 5)]
        })


if __name__ == "__main__":
    unittest.main()
