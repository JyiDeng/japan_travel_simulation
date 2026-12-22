"""Keep each reading tied to its exact Japanese sentence."""
import re

KANJI = re.compile(r"[㐀-䶿一-鿿豈-﫿々〇𠀀-𲎯]")
RUBY = re.compile(f"({KANJI.pattern}+)《([ぁ-ゖー]+)》")


def japanese_texts(day):
    for key in ("place", "tag", "caption", "author", "text_ja"):
        yield day[key]
    theme = day.get("theme")
    if theme:
        yield theme["region"] + " / " + theme["area"]
        yield theme["lens"]
    for reading in day["readings"].values():
        yield reading["ja"]
    for guide in day.get("guide", []):
        for key in ("title_ja", "ja", "source_name"):
            yield guide[key]


def validate_furigana(day):
    required = {s.strip() for s in japanese_texts(day) if KANJI.search(s)}
    seen = set()
    for line in day.get("furigana", []):
        rest = RUBY.sub("", line)
        plain = RUBY.sub(r"\1", line)
        if KANJI.search(rest) or "《" in rest or "》" in rest or plain in seen or plain not in required:
            raise ValueError(f"Check furigana in {day['date']}: {line}")
        seen.add(plain)
    if required - seen:
        raise ValueError("Add furigana (e.g. 旅《たび》) for: " + " / ".join(sorted(required - seen)))
