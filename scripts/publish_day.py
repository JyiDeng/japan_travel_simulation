#!/usr/bin/env python3
"""Render the local photo assets and update the diary from a verified entry."""

import argparse
import fcntl
import hashlib
import json
import math
import os
import random
import re
import tempfile
import xml.etree.ElementTree as ET
from contextlib import contextmanager
from datetime import date, datetime
from email.utils import format_datetime
from html import escape
from zoneinfo import ZoneInfo
from pathlib import Path
from urllib.parse import urlsplit

from PIL import Image, ImageDraw, ImageFilter, ImageOps
from route_plan import diary_today, planned_stop
from furigana import validate_furigana
from vocabulary import vocabulary

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
DAYS = DATA / "days"
PHOTO = ROOT / "assets" / "photos"
ASSETS = ROOT / "assets"
OUT_SIZE = (1920, 1080)
THUMB_SIZE = (640, 360)
TAGS = ("#駅弁", "#駅さんぽ", "#電車", "#電車の旅", "#町さんぽ", "#旅日記")
TEXT_FIELDS = ("text_ja", "text_en", "japanese_level")
READING_LEVELS = {"N5", "N4", "N3", "N2", "N1"}
PLACE_FIELDS = ("furigana", "readings", "coordinates", "guide", "theme")


@contextmanager
def temporary_output(destination):
    with tempfile.NamedTemporaryFile(dir=destination.parent, prefix=".travel-", delete=False) as file:
        path = Path(file.name)
    try:
        yield path
        os.chmod(path, 0o644)
        os.replace(path, destination)
    finally:
        path.unlink(missing_ok=True)


def write_text(destination, value):
    with temporary_output(destination) as temp:
        temp.write_text(value, encoding="utf-8")


def write_image(destination, image, format_name, **settings):
    with temporary_output(destination) as temp:
        image.save(temp, format=format_name, **settings)


def read_days():
    return [json.loads(p.read_text(encoding="utf-8")) for p in sorted(DAYS.glob("*.json"))]


def current_study_level():
    settings = json.loads((DATA / "study.json").read_text(encoding="utf-8"))
    level = settings.get("japanese_level")
    if not isinstance(level, str) or not re.fullmatch(r"N[1-5]", level):
        raise ValueError("Set a valid Japanese level from N5 to N1 in data/study.json.")
    return level


def validate_post(day, expected_level):
    for field in TEXT_FIELDS:
        value = day.get(field)
        if not isinstance(value, str) or not value.strip() or "\n" in value:
            raise ValueError(f"Provide a non-empty single-line value for {field}.")
    level = day["japanese_level"]
    if not re.fullmatch(r"N[1-5]", level) or level != expected_level:
        raise ValueError(f"The Japanese text for this date must use {expected_level}.")


def validate_travel_features(day):
    readings = day.get("readings")
    if not isinstance(readings, dict) or set(readings) != READING_LEVELS - {day["japanese_level"]}:
        raise ValueError("Provide a reading and English translation for each other Japanese level.")
    for level, reading in readings.items():
        if not isinstance(reading, dict):
            raise ValueError(f"Provide bilingual text for {level}.")
        validate_post({"text_ja": reading.get("ja"), "text_en": reading.get("en"),
                       "japanese_level": level}, level)
    coords = day.get("coordinates")
    if (not isinstance(coords, list) or len(coords) != 2 or
            any(type(value) not in (int, float) or not math.isfinite(value) for value in coords) or
            not (24 <= coords[0] <= 46 and 122 <= coords[1] <= 146)):
        raise ValueError("Provide the Japanese destination's latitude and longitude.")

    guide = day.get("guide")
    keys = ("title_ja", "title_en", "ja", "en", "source_name")
    if not isinstance(guide, list) or len(guide) < 2:
        raise ValueError("Add at least two sourced local guide sections.")
    for section in guide:
        if (not isinstance(section, dict) or not https_link(section.get("source")) or
                any(not isinstance(section.get(key), str) or not section[key].strip() for key in keys)):
            raise ValueError("Give every guide section bilingual text and a source link.")


def https_link(value):
    if not isinstance(value, str) or any(char.isspace() for char in value):
        return False
    parsed = urlsplit(value)
    return parsed.scheme == "https" and bool(parsed.hostname)


def validate_theme(theme):
    labels = ("region", "area", "lens")
    if (not isinstance(theme, dict) or
            any(not isinstance(theme.get(key), str) or not theme[key].strip() for key in labels)):
        raise ValueError("The travel theme needs a region, area and lens.")
    icon = theme.get("icon")
    if (not isinstance(icon, str) or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", icon)
            or not (ASSETS / "themes" / f"{icon}.webp").is_file()):
        raise ValueError("The travel theme needs an existing icon.")


def validate(day, history):
    required = ("date", "place", "place_id", "caption", "alt", "source", "author", "license")
    if any(not isinstance(day.get(key), str) or not day[key].strip() or "\n" in day[key]
           for key in required):
        raise ValueError("Complete the entry fields with single-line text.")
    if date.fromisoformat(day["date"]).isoformat() != day["date"]:
        raise ValueError("Use YYYY-MM-DD for the date.")
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", day["place_id"]):
        raise ValueError("Use a stable lowercase identifier for the place.")
    if not https_link(day["source"]):
        raise ValueError("Provide the original photo page as an HTTPS link.")
    if any(old["place_id"] == day["place_id"] or old["place"] == day["place"] for old in history):
        raise ValueError("This place is already in the diary.")
    if any(old["source"] == day["source"] or old["original_hash"] == day["original_hash"]
           for old in history):
        raise ValueError("This background photo is already in the diary.")
    if history:
        last = history[-1]
        if day["date"] <= last["date"]:
            raise ValueError("Append a date later than the latest entry.")
        distance = day.get("distance_km")
        if type(distance) not in (int, float) or not math.isfinite(distance) or not 0 < distance <= 50:
            raise ValueError("The actual travel route must cover at most 50 km.")
        if day.get("from_place_id") != last["place_id"] or not https_link(day.get("route_source")):
            raise ValueError("Document the route from the latest destination.")
        if not isinstance(day.get("route"), str) or not day["route"].strip() or "\n" in day["route"]:
            raise ValueError("Name the route and its mode of travel.")


def available_references(folder):
    catalog_dir = ASSETS / folder
    index = json.loads((catalog_dir / "index.json").read_text(encoding="utf-8"))
    return {key: {**item, "file": str(catalog_dir / item["file"])}
            for key, item in index.items() if (catalog_dir / item["file"]).is_file()}


def select_references(day, history):
    selection = {}
    for field, folder in (("outfit", "wardrobe"), ("expression", "expressions")):
        references = available_references(folder)
        if not references:
            raise ValueError(f"No available {field} references.")
        if field in day:
            key = day[field]
            if key not in references:
                raise ValueError(f"Unknown {field} reference: {key}")
        else:
            previous = history[-1].get(field) if history else None
            options = sorted(key for key in references if key != previous) or sorted(references)
            key = random.Random(day["date"] + day["place_id"] + field).choice(options)
        selection[field] = {"id": key, **references[key]}
    return selection


def base_photo(day, original):
    crop_y = day.get("scene", {}).get("crop_y", 0.5)
    if type(crop_y) not in (int, float) or not 0 <= crop_y <= 1:
        raise ValueError("crop_y must be between 0 and 1.")
    with Image.open(original) as source:
        oriented = ImageOps.exif_transpose(source)
        if oriented.width < oriented.height or oriented.width < 800:
            raise ValueError("Use a landscape source photo at least 800 pixels wide.")
        return ImageOps.fit(oriented.convert("RGB"), OUT_SIZE, Image.Resampling.LANCZOS,
                            centering=(0.5, crop_y))


def rectangle(value, bounds):
    if not isinstance(value, list) or len(value) != 4 or any(type(n) is not int for n in value):
        raise ValueError("Use four integer coordinates for each editing rectangle.")
    left, top, right, bottom = value
    if not (0 <= left < right <= bounds[0] and 0 <= top < bottom <= bounds[1]):
        raise ValueError("The editing rectangle must fit within its source.")
    return left, top, right, bottom


def scene_context(day):
    return rectangle(day.get("scene", {}).get("context"), OUT_SIZE)


def render_photo(day, original, edited):
    base = base_photo(day, original)
    left, top, right, bottom = scene_context(day)
    context_size = right - left, bottom - top
    scene = day["scene"]
    edit_left, edit_top, edit_right, edit_bottom = rectangle(scene.get("edit"), context_size)
    with Image.open(edited) as source:
        if source.mode in ("RGBA", "LA") and source.getchannel("A").getextrema()[0] < 255:
            raise ValueError("Supply the edited scene with its background.")
        if abs(source.width / source.height - context_size[0] / context_size[1]) > 0.015:
            raise ValueError("The edited scene must have the same framing as the reference crop.")
        local = source.convert("RGB").resize(context_size, Image.Resampling.LANCZOS)
    region = local.crop((edit_left, edit_top, edit_right, edit_bottom))
    feather = scene.get("feather", 8)
    if type(feather) is not int or not 0 <= feather <= 32 or min(region.size) <= feather * 6:
        raise ValueError("The feather width must fit inside the editing rectangle.")
    mask = Image.new("L", region.size, 255)
    if feather:
        mask = Image.new("L", region.size)
        inset = feather * 2
        ImageDraw.Draw(mask).rounded_rectangle(
            (inset, inset, region.width - inset - 1, region.height - inset - 1),
            radius=feather * 2, fill=255,
        )
        mask = mask.filter(ImageFilter.GaussianBlur(feather))
    base.paste(region, (left + edit_left, top + edit_top), mask)
    return base


def check_translations(day, texts):
    translations = {day["japanese_level"]: day["text_en"]}
    translations.update({level: row["en"] for level, row in day["readings"].items()})
    for i, note in enumerate(day["guide"]):
        translations[f"title{i}"] = note["title_en"]
        translations[f"guide{i}"] = note["en"]
    for key, translation in translations.items():
        marked = texts.get(day["date"] + key)
        if marked and re.sub(r"\[\d+ ([^\]]+)\]", r"\1", marked) != translation:
            raise ValueError(f"{day['date']} {key} 的英文与词汇表对照译文不一致，请核对日文后同步修改。")


def public_entry(day):
    entry = {key: day[key] for key in ("date", "place", "caption", "alt", "tag", "author", "license", "source")}
    entry.update({key: day[key] for key in (*TEXT_FIELDS, *PLACE_FIELDS) if key in day})
    stem = photo_stem(day)
    entry["image"] = f'assets/photos/{stem}.jpg'
    entry["thumb"] = f'assets/photos/{stem}-thumb.webp'
    entry["vocabulary"] = vocabulary(day)
    return entry


def photo_stem(day):
    return day["date"] + ("-scene" if "scene" in day else "")


SITE = "https://jyideng.github.io/japan_travel_simulation/"


def post_html(entry):
    photo = SITE + entry["image"]
    parts = [
        f'<p><img src="{photo}" alt="{escape(entry["alt"])}" style="max-width:100%;height:auto"></p>',
        f'<p>{escape(entry["place"])}　{escape(entry["tag"])}</p>',
    ]
    readings = dict(entry["readings"])
    readings[entry["japanese_level"]] = {"ja": entry["text_ja"], "en": entry["text_en"]}
    for level in sorted(READING_LEVELS, reverse=True):
        text = readings[level]
        parts.append(f'<p><strong>{level}</strong><br>{escape(text["ja"])}'
                     f'<br><span lang="en">{escape(text["en"])}</span></p>')

    license_name = entry["license"]
    if license_name.startswith("CC0"):
        path = "publicdomain/zero/1.0"
    else:
        _, kind, version = license_name.split()
        path = f"licenses/{kind.lower()}/{version}"
    parts.append(f'<p><small>AI合成 · 原写真 <a href="{escape(entry["source"])}">{escape(entry["author"])}</a>'
                 f' · <a href="https://creativecommons.org/{escape(path)}/">{escape(license_name)}</a></small></p>')
    parts.append(f'<p><a href="{SITE}#day/{entry["date"]}">旅のアルバムでこの日を見る</a></p>')
    return "".join(parts)


def rss_feed(entries):
    rss = ET.Element("rss", version="2.0", **{"xmlns:atom": "http://www.w3.org/2005/Atom"})
    channel = ET.SubElement(rss, "channel")
    ET.SubElement(channel, "title").text = "旅のアルバム · みのり"
    ET.SubElement(channel, "link").text = SITE
    ET.SubElement(channel, "atom:link", href=SITE + "feed.xml", rel="self", type="application/rss+xml")
    ET.SubElement(channel, "description").text = "架空の旅人みのりの写真日記。N5からN1までの日本語と英訳で読めます。"
    ET.SubElement(channel, "language").text = "ja"
    today = diary_today().isoformat()
    for entry in entries:
        if entry["date"] > today:
            continue
        link = SITE + "#day/" + entry["date"]
        published = datetime.fromisoformat(entry["date"]).replace(tzinfo=ZoneInfo("America/Los_Angeles"))
        item = ET.SubElement(channel, "item")
        ET.SubElement(item, "title").text = entry["caption"]
        ET.SubElement(item, "link").text = link
        ET.SubElement(item, "guid", isPermaLink="true").text = link
        ET.SubElement(item, "pubDate").text = format_datetime(published)
        ET.SubElement(item, "description").text = post_html(entry)
    ET.indent(rss)
    return ET.tostring(rss, encoding="unicode", xml_declaration=True) + "\n"


def rebuild(history):
    notes = ["# 旅行照片来源", "",
             "这里记录背景实拍的出处，以及从上一站到这一站的行程。", ""]
    for day in reversed(history):
        edit_note = ("画面局部加入了按现场光线和动作生成的人物。"
                     if "scene" in day else "画面裁成横版后叠加了手绘人物。")
        if day.get("ai_scene"):
            edit_note = "根据原照用 AI 合成旅人和场景，部分细节可能变化。"
        credit = (f'背景实拍刊于 {day["author"]}。' if day.get("credit_kind") == "publisher"
                  else f'背景实拍由 {day["author"]} 拍摄。')
        notes += [f'## {day["date"]}　{day["place"]}', "",
                  f'{credit}{day["license"]}。'
                  f' {edit_note} [查看原图]({day["source"]})', ""]
        if "distance_km" in day:
            notes += [f'{day["route"]}，约 {day["distance_km"]:g} 公里。'
                      f' [查看路线资料]({day["route_source"]})', ""]
    write_text(ROOT / "照片来源.md", "\n".join(notes))
    study = (DATA / "word-study.js").read_text(encoding="utf-8")
    texts = json.loads(study.split("=", 1)[1].strip().rstrip(";"))["texts"]
    for day in history:
        check_translations(day, texts)
    entries = [public_entry(day) for day in reversed(history)]
    write_text(ROOT / "feed.xml", rss_feed(entries))
    rendered = json.dumps(entries, ensure_ascii=False, indent=2)
    write_text(DATA / "entries.js", "window.TRAVEL_DAYS = " + rendered + ";\n")


def publish(day, original, edited, history, replace=False):
    key = day.get("date")
    existing = next((old for old in history if old["date"] == key), None)
    if existing and day.get("place_id") != existing["place_id"]:
        raise ValueError("That date already has a different destination.")
    if existing and not replace:
        rebuild(history)
        print(f"{key} already exists. Diary index refreshed.")
        return
    if not existing and not replace:
        if not isinstance(key, str):
            raise ValueError("Use YYYY-MM-DD for the date.")
        day_date = date.fromisoformat(key)
        if day_date > diary_today():
            raise ValueError("Travel photos can be published on or after their diary date.")
        stop = planned_stop("japan", day_date)
        if any(day.get(field) != stop[field] for field in ("place_id", "place")):
            raise ValueError(f"{key} is planned for {stop['place']} ({stop['place_id']}).")
        if "theme" in stop:
            day["theme"] = stop["theme"]
    if existing and "theme" not in day and "theme" in existing:
        day["theme"] = existing["theme"]
    if "theme" in day:
        validate_theme(day["theme"])

    day["original_hash"] = hashlib.sha256(original.read_bytes()).hexdigest()
    if replace and (not existing or any(day.get(field) != existing.get(field) for field in
                    ("place", "place_id", "source", "original_hash", "from_place_id", "distance_km"))):
        raise ValueError("A replacement must use the same date, location, source photo and route.")
    earlier = [old for old in history if old["date"] < key] if replace else history
    validate(day, earlier)
    expected_level = (existing or {}).get("japanese_level") or current_study_level()
    validate_post(day, expected_level)
    validate_travel_features(day)
    for name in ("outfit", "expression", "action"):
        if not isinstance(day.get(name), str) or not day[name].strip() or "\n" in day[name]:
            raise ValueError(f"Record the {name} used in the scene edit.")
    select_references(day, earlier)
    choices = [tag for tag in TAGS if not earlier or tag != earlier[-1]["tag"]]
    day["tag"] = day.get("tag") or random.Random(key + ":tag").choice(choices)
    validate_furigana(day)
    vocabulary(day)
    photo = render_photo(day, original, edited)
    stem = photo_stem(day)
    write_image(PHOTO / f"{stem}.jpg", photo, "JPEG", quality=93, subsampling=0, optimize=True)
    write_image(PHOTO / f"{stem}-thumb.webp", photo.resize(THUMB_SIZE, Image.Resampling.LANCZOS),
                "WEBP", quality=86)
    write_text(DAYS / f"{key}.json", json.dumps(day, ensure_ascii=False, indent=2) + "\n")
    rebuild(read_days())
    print(f'{key}  {day["place"]}  {day["outfit"]}  {day["expression"]}  {day["tag"]}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("entry", nargs="?", type=Path, help="JSON with the verified photo and route")
    parser.add_argument("original", nargs="?", type=Path, help="downloaded landscape source image")
    parser.add_argument("edited", nargs="?", type=Path, help="the newly edited scene with background")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--rebuild", action="store_true", help="refresh the album and source memo")
    mode.add_argument("--select", action="store_true", help="print the selected outfit and expression for an entry")
    mode.add_argument("--prepare", type=Path, metavar="CROP", help="save the photo region for the image editor")
    mode.add_argument("--preview", type=Path, metavar="IMAGE", help="write a preview of the full edited frame")
    mode.add_argument("--replace", action="store_true", help="replace the render of an existing date")
    args = parser.parse_args()

    required = 0 if args.rebuild else 1 if args.select else 2 if args.prepare else 3
    if sum(path is not None for path in (args.entry, args.original, args.edited)) != required:
        parser.error(f"This mode expects {required} positional argument(s).")
    day = json.loads(args.entry.read_text(encoding="utf-8")) if args.entry else None
    if args.prepare:
        base_photo(day, args.original).crop(scene_context(day)).save(args.prepare, "PNG")
        return
    if args.preview:
        render_photo(day, args.original, args.edited).save(args.preview, "PNG")
        return

    DAYS.mkdir(parents=True, exist_ok=True)
    PHOTO.mkdir(parents=True, exist_ok=True)
    with (DATA / ".publish.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        history = read_days()
        if args.rebuild:
            rebuild(history)
        elif args.select:
            earlier = [old for old in history if old["date"] < day["date"]]
            print(json.dumps(select_references(day, earlier), ensure_ascii=False, indent=2))
        else:
            publish(day, args.original, args.edited, history, args.replace)


if __name__ == "__main__":
    try:
        main()
    except ValueError as exc:
        raise SystemExit(str(exc))
