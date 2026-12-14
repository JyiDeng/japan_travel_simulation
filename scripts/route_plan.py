#!/usr/bin/env python3
"""Look up a stop in the private monthly travel plan."""

import argparse
import calendar
import json
import math
import re
from datetime import date, datetime
from pathlib import Path
from zoneinfo import ZoneInfo


ROOT = Path(__file__).resolve().parents[1]
ROUTES = Path.home() / "Library" / "Application Support" / "my-travel" / "routes"
STORIES = ("japan", "china")


def diary_today():
    return datetime.now(ZoneInfo("America/Los_Angeles")).date()


def plan_path(story, month):
    if story not in STORIES or not re.fullmatch(r"20\d{2}-(0[1-9]|1[0-2])", month):
        raise ValueError("请使用中日篇现有名称和 YYYY-MM 格式的月份。")
    return ROUTES / story / f"{month}.json"


def read_plan(story, month):
    path = plan_path(story, month)
    if not path.is_file():
        raise ValueError(f"还没有 {month} 的路线表。请先填写 {path}")
    entries = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(entries, list) or not entries:
        raise ValueError(f"路线表需要至少一个站点。{path}")

    seen_places = set()
    previous = ""
    for stop in entries:
        fields = ("date", "place_id", "place", "area", "via")
        if (not isinstance(stop, dict) or
                any(not isinstance(stop.get(key), str) or not stop[key].strip() for key in fields)):
            raise ValueError(f"每个站点都要填写日期、地点编号、名称、地区和交通方式。{path}")
        key = stop["date"]
        if date.fromisoformat(key).isoformat() != key or key[:7] != month:
            raise ValueError(f"{key} 的日期需要属于 {month}。")
        if key <= previous:
            raise ValueError(f"{key} 重复或日期顺序有误。")
        place_id = stop["place_id"]
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", place_id):
            raise ValueError(f"{key} 的地点编号应使用小写字母、数字和连字符。")
        if place_id in seen_places:
            raise ValueError(f"路线里重复安排了 {stop['place']}。")
        coordinates = stop.get("coordinates")
        if (not isinstance(coordinates, list) or len(coordinates) != 2 or
                any(type(value) not in (int, float) or not math.isfinite(value) for value in coordinates)):
            raise ValueError(f"{key} 需要两个有效的经纬度数字。")
        lat, lon = coordinates
        lat_min, lat_max, lon_min, lon_max = (24, 46, 122, 146) if story == "japan" else (18, 54, 73, 136)
        if not (lat_min <= lat <= lat_max and lon_min <= lon <= lon_max):
            raise ValueError(f"{key} 的经纬度超出该篇的范围。")
        seen_places.add(place_id)
        previous = key
    return entries


def planned_stop(story, day):
    key = day.isoformat()
    for stop in read_plan(story, key[:7]):
        if stop["date"] == key:
            return stop
    raise ValueError(f"{key} 还没有安排地点，请先更新当月路线表。")


def published_entries(story):
    if story == "japan":
        return [json.loads(file.read_text(encoding="utf-8"))
                for file in sorted((ROOT / "data" / "days").glob("*.json"))]
    source = (ROOT / "data" / "china-entries.js").read_text(encoding="utf-8")
    return json.loads(source.removeprefix("window.CHINA_TRAVEL_DAYS = ").strip().removesuffix(";"))


def check_month(story, month):
    entries = read_plan(story, month)
    published = published_entries(story)
    dates_by_place = {stop["place_id"]: stop["date"] for stop in published}
    places_by_date = {stop["date"]: stop["place_id"] for stop in published}
    for stop in entries:
        when, place_id = stop["date"], stop["place_id"]
        if dates_by_place.get(place_id, when) != when or places_by_date.get(when, place_id) != place_id:
            raise ValueError(f"{when} 安排的 {stop['place']} 和已发布的日记冲突。")
    plans_dir = plan_path(story, month).parent
    current_ids = {stop["place_id"] for stop in entries}
    for other in sorted(plans_dir.glob("20??-??.json")):
        if other.stem != month:
            for stop in read_plan(story, other.stem):
                if stop["place_id"] in current_ids:
                    raise ValueError(f"{stop['place']} 已经排在 {other.stem}。")

    dates = {stop["date"] for stop in entries} | set(places_by_date)
    days = calendar.monthrange(*map(int, month.split("-")))[1]
    missing = [f"{month}-{n:02d}" for n in range(1, days + 1) if f"{month}-{n:02d}" not in dates]
    if missing:
        raise ValueError(f"这个月还缺 {', '.join(missing)}。")
    return {"month": month, "published": sum(key.startswith(month) for key in places_by_date),
            "scheduled": sum(stop["date"] not in places_by_date for stop in entries)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--story", choices=STORIES, default="japan")
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--date", type=date.fromisoformat, help="look up a date instead of today")
    modes.add_argument("--check-month", metavar="YYYY-MM", help="check that every day has a stop")
    args = parser.parse_args()
    try:
        if args.check_month:
            result = check_month(args.story, args.check_month)
        else:
            day = args.date or diary_today()
            result = next(({"date": entry["date"], "place": entry["place"], "status": "published"}
                           for entry in published_entries(args.story) if entry["date"] == day.isoformat()), None)
            if result is None:
                result = {**planned_stop(args.story, day), "status": "planned"}
    except (OSError, ValueError) as exc:
        parser.exit(1, f"{exc}\n")
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
