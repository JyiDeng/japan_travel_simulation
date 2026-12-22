"""Index Japanese words in the published diary and guide, with exact source forms."""
import re
import sys
from functools import lru_cache
from pathlib import Path

from furigana import KANJI, RUBY


@lru_cache(maxsize=1)
def tokenizer():
    sys.path.append(str(Path.home() / "Library/Application Support/my-travel/lexicon"))
    try:
        from fugashi import Tagger
    except ImportError as exc:
        raise RuntimeError('Install with python3 -m pip install --target "$HOME/Library/Application Support/my-travel/lexicon" fugashi==1.5.2 unidic-lite==1.0.8') from exc
    return Tagger()


def sources(day):
    yield "caption", day["caption"]
    yield day["japanese_level"], day["text_ja"]
    for level, reading in day["readings"].items():
        yield level, reading["ja"]
    for i, note in enumerate(day.get("guide", [])):
        yield f"title{i}", note["title_ja"]
        yield f"guide{i}", note["ja"]


def hiragana(text):
    return "".join(chr(ord(c) - 96) if "ァ" <= c <= "ヶ" else c for c in text)


def annotate(word, reading):
    if not KANJI.search(word):
        return word
    pattern = re.sub(KANJI.pattern + "+", "(.+?)", re.escape(hiragana(word)))
    match = re.fullmatch(pattern, hiragana(reading))
    if not match:
        raise ValueError(f"Review vocabulary reading for {word} ({reading})")
    parts = iter(match.groups())
    return re.sub(KANJI.pattern + "+", lambda m: m[0] + "《" + next(parts) + "》", word)


# UniDic lists some potential forms as independent ichidan verbs.
POTENTIALS = {"歩ける":"歩く", "またげる":"またぐ", "探せる":"探す", "見渡せる":"見渡す",
              "選べる":"選ぶ", "楽しめる":"楽しむ", "読める":"読む", "たどれる":"たどる",
              "上がれる":"上がる", "渡れる":"渡る"}
GROUPS = {"五段":"godan", "上一段":"ichidan", "下一段":"ichidan",
          "サ行変格":"irregular", "カ行変格":"irregular"}
POS = {"形容詞":"i", "形状詞":"na", "副詞":"adv", "連体詞":"prenominal",
       "接続詞":"conjunction", "感動詞":"interjection"}


def extract(text, tokens):
    raw = RUBY.sub(r"\1", text)
    offsets = []
    cursor = 0
    for token in tokens:
        cursor = raw.index(token.surface, cursor)
        offsets.append(cursor)
        cursor += len(token.surface)
    i = 0
    while i < len(tokens):
        start = i
        t = tokens[i]
        i += 1
        f = t.feature
        word, kana = f.orthBase, f.kanaBase
        if not word or not kana or f.pos2 == "助動詞語幹":
            continue
        after = tokens[i] if i < len(tokens) else None
        following = after.surface if after else ""
        group = POS.get(f.pos1)
        if f.pos1 == "動詞":
            group = GROUPS.get(f.cType.split("-")[0])
        if f.pos3 == "サ変可能" and after and after.feature.orthBase == "する":
            word += "する"
            kana += "スル"
            group = "irregular"
            i += 1
        elif f.pos3 == "形状詞可能" and following in ("な", "に", "で", "だ", "です"):
            group = "na"
        elif word == "より" and raw[:offsets[start]].endswith("いつも"):
            continue
        elif word == "きる" and start and tokens[start-1].surface == "冷え":
            group, word, kana = "godan", "冷えきる", "ヒエキル"
            start -= 1
        elif (word in ("一歩", "ふう") or (word == "ジャンジャン" and ("横丁" in raw or "来太郎" in raw or "「ジャンジャン」" in raw))
              or (word == "わー" and "パンわーるど" in text)
              or (word == "つけだす" and "つけだしに浸" in text)):
            continue
        elif word == "つれる" and following == "て" and start and tokens[start-1].surface == "に":
            group, word, kana = "phrase", "につれて", "ニツレテ"
            start -= 1
            i += 1
        elif word == "行き交う" and "行《ゆ》き交" in text:
            kana = "ユキカウ"
        elif word == "大きめ" and following == "の":
            group = "phrase"
        elif word == "何" and following == "気" and i+1 < len(tokens) and tokens[i+1].surface == "ない":
            group, word, kana = "i", "何気ない", "ナニゲナイ"
            i += 2
        elif word == "いざ":
            group = "adv"
        elif word in ("ぐっ", "すっ", "シャキッ", "点々") and following == "と":
            word += "と"
            kana += "ト"
            group = "adv"
            i += 1
        elif word == "いっぱい" and following in ("", "！", "。", "、"):
            group = "adv"
        elif word == "開く" and "開《あ》" in text:
            kana = "アク"
        elif word == "描く" and "描《か》" in text:
            kana = "カク"
        elif word == "入れる" and following == "そう" and "入《はい》れそう" in text:
            word, kana, group = "入る", "ハイル", "godan"
        elif word in POTENTIALS:
            word = POTENTIALS[word]
            kana = kana[:-2] + word[-1]
            group = "godan"
        if not group:
            continue
        # Keep the actual endings (歩きました, 赤かった, etc.) searchable.
        end = i
        while end < len(tokens) and tokens[end].feature.pos1 == "助動詞":
            end += 1
        if end < len(tokens) and tokens[end].feature.pos2 == "接続助詞" and tokens[end].surface in ("て","で"):
            end += 1
        offset = offsets[start]
        form = raw[offset:offsets[end-1] + len(tokens[end-1].surface)]
        # Match JavaScript string indices even after an emoji.
        yield group, annotate(word, kana), form, len(raw[:offset].encode("utf-16-le")) // 2


def vocabulary(day):
    marked = {RUBY.sub(r"\1", s): s for s in day["furigana"]}
    result = {}
    for key, text in sources(day):
        rows = list(dict.fromkeys(extract(marked.get(text, text), tokenizer()(text))))
        if any(form not in text for _, _, form, _ in rows):
            raise ValueError(f"Check vocabulary in {day['date']} {key}")
        if rows:
            result[key] = rows
    return result
