"use strict";

const china = false;
if (new URLSearchParams(location.search).has("story")) {
  const url = new URL(location.href);
  url.searchParams.delete("story");
  history.replaceState(null, "", url);
}
const label = (ja, zh) => china ? zh : ja;
const nativeLanguage = label("ja", "zh");
const pageLanguage = label("ja", "zh-Hans");
const levelField = label("japanese_level", "hsk_level");
const diaryTimezone = "America/Los_Angeles";
const today = new Intl.DateTimeFormat("sv-SE", { timeZone: diaryTimezone }).format(new Date());
const entries = [...(china ? window.CHINA_TRAVEL_DAYS || [] : window.TRAVEL_DAYS)]
  .filter(day => day.date <= today)
  .sort((a, b) => b.date.localeCompare(a.date));
const entriesByDate = new Map(entries.map(day => [day.date, day]));
const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
const currentMonth = today.slice(0, 7);
const byId = (id) => document.getElementById(id);
const dayLink = (date) => "#day/" + date;
const monthLink = (month) => "#calendar/" + month;
const mapLink = (date) => date ? "#map/" + date : "#map";
const storage = china ? "travel-album.china" : "travel-album";
const likesKey = storage + ".liked-dates";
const readingKey = storage + ".reading-level";
const levels = china ? ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6", "HSK 7-9"] :
  ["N5", "N4", "N3", "N2", "N1"];
const like = byId("like");
const readingLevel = byId("reading-level");
const translationToggle = byId("translation-toggle");
const translation = byId("post-translation");
const guideDialog = byId("guide-dialog");
const mapEntries = entries.filter(day => day.coordinates).reverse();
const likedDates = loadLikes();
let displayedDate = entries[0]?.date;
let displayedMonth = currentMonth;
let mapDay;
let wholeCountry = false;
let readingPreference = loadReadingPreference();
let guideDay;
let guideEnglish = false;

function setStoryLanguage() {
  if (!china) return;
  document.documentElement.lang = pageLanguage;
  document.title = "旅行相册 · 中国篇";
  document.querySelectorAll("[data-zh]").forEach(element => { element.textContent = element.dataset.zh; });
  document.querySelectorAll("[data-zh-label]").forEach(element => {
    element.setAttribute("aria-label", element.dataset.zhLabel);
    if (element.hasAttribute("title")) element.title = element.dataset.zhLabel;
  });
  const switcher = byId("story-switch");
  switcher.href = "?story=japan";
  switcher.textContent = "日本篇";
  byId("post-avatar").src = "assets/china/avatar.webp";
  const mapSource = byId("map-source");
  mapSource.href = "https://www.openstreetmap.org/copyright";
  mapSource.textContent = "© OpenStreetMap contributors";
}

function loadLikes() {
  try {
    const saved = JSON.parse(localStorage.getItem(likesKey));
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
}

function loadReadingPreference() {
  try {
    const level = localStorage.getItem(readingKey);
    return levels.includes(level) ? level : null;
  } catch {
    return null;
  }
}

function showLike() {
  const liked = likedDates.has(displayedDate);
  like.setAttribute("aria-pressed", String(liked));
  like.title = liked ? label("このブラウザのお気に入りから外す", "取消收藏") : label("このブラウザに保存", "收藏到本浏览器");
  like.setAttribute("aria-label", like.title);
}

function showTranslation(visible) {
  translation.hidden = !visible;
  if (!visible) document.querySelectorAll("#post-copy .paired-hover, #post-translation .paired-hover")
    .forEach(el => el.classList.remove("paired-hover"));
  translationToggle.setAttribute("aria-expanded", String(visible));
  setJapanese(translationToggle, visible ? label("英訳を閉じる", "收起英译") : label("英訳を見る", "查看英译"));
}

function showReading(day, preference = readingPreference) {
  const readings = { ...day.readings };
  const authorLevel = day[levelField];
  const baseText = day["text_" + nativeLanguage];
  if (baseText) {
    readings[authorLevel || levels[0]] = { [nativeLanguage]: baseText, en: day.text_en };
  }
  const options = levels.filter(level => readings[level]);
  const level = options.includes(preference) ? preference : authorLevel || options[0];
  readingLevel.replaceChildren(...options.map(value => new Option(value, value)));
  readingLevel.value = level || "";
  readingLevel.hidden = options.length < 2;
  readingLevel.title = authorLevel ? label("日記を書いたときは ", "默认阅读等级 ") + authorLevel : label("読むレベル", "阅读等级");
  const copy = byId("post-copy");
  setJapanese(copy, readings[level]?.[nativeLanguage] || "", day);
  copy.hidden = !copy.textContent;
  translation.textContent = readings[level]?.en || "";
  pairReading(copy, translation, day, level);
  translationToggle.hidden = !translation.textContent;
  showTranslation(Boolean(translation.textContent) && !translation.hidden);
  const studyLevel = byId("study-level");
  studyLevel.textContent = authorLevel || "";
  studyLevel.hidden = !authorLevel || options.length > 1;
}

function formatPhotoDate(key) {
  const [year, month, day] = key.split("-").map(Number);
  const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const weekday = china ? "周" + "日一二三四五六"[dayOfWeek] : weekdays[dayOfWeek];
  return `${year}年${month}月${day}日（${weekday}）`;
}

function dateKey(year, month, day) {
  return [year, String(month).padStart(2, "0"), String(day).padStart(2, "0")].join("-");
}

function markView(view) {
  for (const name of ["feed", "about", "calendar", "map", "words"]) {
    byId(name).hidden = view !== name;
    const tab = byId(name + "-tab");
    if (view === name) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  }
}

function altFor(day) {
  return day.alt || (day.place + label("の旅の写真", "的旅行照片"));
}

function showTheme(day) {
  const theme = day.theme;
  const badge = byId("post-theme");
  badge.hidden = !theme;
  if (!theme) return;
  byId("post-theme-icon").src = "assets/themes/" + theme.icon + ".webp";
  setJapanese(byId("post-theme-area"), theme.region + " / " + theme.area, day);
  setJapanese(byId("post-theme-lens"), theme.lens, day);
}

function showDay(day) {
  if (!day) return;
  markView("feed");
  displayedDate = day.date;
  byId("calendar-tab").href = monthLink(day.date.slice(0, 7));
  byId("map-tab").href = mapLink(day.coordinates ? day.date : "");
  setJapanese(byId("caption"), day.caption, day);
  setJapanese(byId("hashtag"), day.tag, day);
  showTranslation(false);
  showReading(day);
  byId("post-guide").hidden = !day.guide?.length;
  const date = byId("post-date");
  date.dateTime = day.date;
  setJapanese(date, formatPhotoDate(day.date));
  showTheme(day);
  const photo = byId("post-image");
  byId("source").href = day.source;
  setJapanese(byId("source"), day.author, day);
  byId("license").textContent = day.license;
  const [prefix, type, version] = day.license.split(" ");
  byId("license").href = "https://creativecommons.org/" + (prefix === "CC0"
    ? "publicdomain/zero/1.0/" : "licenses/" + type.toLowerCase() + "/" + version + "/");
  photo.src = day.image;
  photo.alt = altFor(day);
  setJapanese(byId("post-place"), day.place, day);
  showLike();
  const index = entries.indexOf(day);
  byId("older-day").disabled = index + 1 >= entries.length;
  byId("newer-day").disabled = index === 0;
}

function showMonth(month) {
  markView("calendar");
  displayedMonth = month;
  byId("feed-tab").href = displayedDate ? dayLink(displayedDate) : "#day";
  byId("current-month").disabled = month === currentMonth;

  const [year, number] = month.split("-").map(Number);
  const offset = (new Date(year, number - 1, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, number, 0).getDate();
  const weeks = Math.ceil((offset + daysInMonth) / 7);
  const grid = byId("month-grid");
  grid.style.setProperty("--weeks", weeks);
  setJapanese(byId("month-title"), year + "年" + number + "月");

  const cells = document.createDocumentFragment();
  for (let slot = 0; slot < weeks * 7; slot += 1) {
    const numberInMonth = slot - offset + 1;
    if (numberInMonth < 1 || numberInMonth > daysInMonth) {
      const empty = document.createElement("div");
      empty.className = "day-cell outside";
      empty.setAttribute("aria-hidden", "true");
      cells.append(empty);
      continue;
    }

    const key = dateKey(year, number, numberInMonth);
    const entry = entriesByDate.get(key);
    const cell = document.createElement(entry ? "a" : "div");
    cell.className = "day-cell";
    const label = document.createElement("time");
    label.className = "day-number";
    label.dateTime = key;
    label.textContent = numberInMonth;
    if (key === today) label.setAttribute("aria-current", "date");

    if (entry) {
      cell.href = dayLink(key);
      cell.classList.add("has-photo");
      cell.setAttribute("aria-label", formatPhotoDate(key) + "、" + entry.place);
      const image = document.createElement("img");
      image.src = entry.thumb;
      image.alt = "";
      image.width = 640;
      image.height = 360;
      cell.append(image);
    }
    cell.append(label);
    cells.append(cell);
  }
  grid.replaceChildren(cells);
}

function highlightMapDay(day) {
  for (const node of byId("map").querySelectorAll("[data-stop]")) {
    const selected = node.dataset.stop === day?.date;
    if (node.tagName.toLowerCase() === "button") {
      if (selected) node.setAttribute("aria-current", "location");
      else node.removeAttribute("aria-current");
    } else {
      node.setAttribute("aria-pressed", String(selected));
    }
  }
  byId("map-photo").hidden = !day;
  byId("map-guide").hidden = !day?.guide?.length;
  if (day) {
    byId("map-photo").href = dayLink(day.date);
    byId("map-stops").querySelector('[aria-current="location"]')?.scrollIntoView({block: "nearest"});
  }
}

function chooseMapDay(day) {
  mapDay = day;
  highlightMapDay(day);
  window.revealJourneyStop(byId("journey-map"), day.coordinates);
  history.replaceState(null, "", mapLink(day.date));
}

function drawMap() {
  window.renderJourneyMap(byId("journey-map"), mapEntries, wholeCountry, chooseMapDay, china);
  highlightMapDay(mapDay);
}

function showMap(requested) {
  markView("map");
  const day = entriesByDate.get(requested);
  mapDay = day?.coordinates ? day : mapDay || mapEntries.at(-1);
  byId("feed-tab").href = dayLink(displayedDate || entries[0]?.date || "");
  byId("map-empty").hidden = Boolean(mapEntries.length);
  const stops = mapEntries.map((entry, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "map-stop";
    button.dataset.stop = entry.date;
    const number = document.createElement("span");
    number.className = "stop-number";
    number.textContent = index + 1;
    const text = document.createElement("span");
    text.className = "stop-text";
    const title = document.createElement("strong");
    setJapanese(title, entry.place, entry);
    const date = document.createElement("time");
    date.dateTime = entry.date;
    setJapanese(date, formatPhotoDate(entry.date));
    text.append(title, date);
    button.append(number, text);
    button.addEventListener("click", () => chooseMapDay(entry));
    item.append(button);
    return item;
  });
  byId("map-stops").replaceChildren(...stops);
  drawMap();
}

function drawGuide() {
  const sections = guideDay.guide.map((section, index) => {
    const block = document.createElement("section");
    const title = document.createElement("h3");
    const text = document.createElement("p");
    const source = document.createElement("a");
    block.lang = pageLanguage;
    function addPair(element, original, english, key) {
      setJapanese(element, original, guideDay);
      block.append(element);
      if (!guideEnglish) return;
      const line = document.createElement("p");
      line.lang = "en";
      line.textContent = english;
      pairReading(element, line, guideDay, key + index);
      block.append(line);
    }
    addPair(title, section["title_" + nativeLanguage], section.title_en, "title");
    addPair(text, section[nativeLanguage], section.en, "guide");
    source.href = section.source;
    source.target = "_blank";
    source.rel = "noopener";
    source.lang = pageLanguage;
    setJapanese(source, section.source_name, guideDay);
    block.append(source);
    return block;
  });
  byId("guide-sections").replaceChildren(...sections);
  const toggle = byId("guide-language");
  setJapanese(toggle, guideEnglish ? label("英訳を閉じる", "收起英译") : label("英訳を見る", "查看英译"));
  toggle.setAttribute("aria-pressed", String(guideEnglish));
}

function openGuide(day, bilingual = false) {
  if (!day?.guide?.length) return;
  guideDay = day;
  guideEnglish = bilingual;
  setJapanese(byId("guide-title"), day.place, day);
  setJapanese(byId("guide-level"), day[levelField] ? label("日記を書いたときのレベル ", "默认阅读等级 ") + day[levelField] : "");
  drawGuide();
  guideDialog.showModal();
  byId("guide-sections").scrollTop = 0;
}

function stepDay(offset) {
  const index = entries.findIndex(day => day.date === displayedDate);
  const destination = entries[index + offset];
  if (destination) location.hash = dayLink(destination.date);
}

function stepMonth(offset) {
  const [year, month] = displayedMonth.split("-").map(Number);
  const target = new Date(year, month - 1 + offset, 1);
  location.hash = monthLink(dateKey(target.getFullYear(), target.getMonth() + 1, 1).slice(0, 7));
}

const sampleTips = {
  N5: "短い文で、目の前にあるものを伝えます。",
  N4: "動作をつないで、そのあとどうなったかを伝えます。",
  N3: "何かをしているうちに気持ちが変わる様子を描きます。",
  N2: "気持ちが変わった瞬間を、細かな描写とともに伝えます。",
  N1: "言葉の選び方や言い回しで、迷いの微妙な変化を表します。"
};
const sampleButtons = document.querySelectorAll(".level-options button");
function showSample(level) {
  const day = entriesByDate.get("2026-12-10");
  if (!day) return;
  const reading = day.readings[level] || { ja: day.text_ja, en: day.text_en };
  sampleButtons.forEach(b => b.setAttribute("aria-pressed", b.textContent === level));
  setJapanese(byId("level-tip"), sampleTips[level]);
  setJapanese(byId("sample-ja"), reading.ja, day);
  byId("sample-en").textContent = reading.en;
}
sampleButtons.forEach(b => b.addEventListener("click", () => showSample(b.textContent)));
showSample("N5");

function route() {
  if (guideDialog.open) guideDialog.close();
  const [view, requested, section] = location.hash.slice(1).split("/");
  if (view === "words") {
    markView("words");
    showWords(entries);
  } else if (view === "about") {
    markView("about");
    byId("about").scrollTop = 0;
  } else if (view === "calendar") {
    showMonth(/^20[0-9]{2}-(0[1-9]|1[0-2])$/.test(requested || "") ? requested : currentMonth);
  } else if (view === "map") {
    showMap(requested);
  } else {
    const day = entriesByDate.get(requested) || entries[0];
    if (day) {
      showDay(day);
      if (levels.includes(section)) showReading(day, section);
      if (/^(guide|title)\d+$/.test(section)) {
        const index = Number(section.slice(5));
        if (day.guide?.[index]) {
          openGuide(day, true);
          byId("guide-sections").children[index].scrollIntoView({block:"nearest"});
        }
      }
    }
    else showMonth(currentMonth);
  }
}

byId("older-day").addEventListener("click", () => stepDay(1));
byId("newer-day").addEventListener("click", () => stepDay(-1));
byId("previous-month").addEventListener("click", () => stepMonth(-1));
byId("next-month").addEventListener("click", () => stepMonth(1));
byId("current-month").addEventListener("click", () => { location.hash = monthLink(currentMonth); });
translationToggle.addEventListener("click", () => showTranslation(translation.hidden));
readingLevel.addEventListener("change", () => {
  readingPreference = readingLevel.value;
  try {
    localStorage.setItem(readingKey, readingPreference);
  } catch {
    // The choice is still available for this tab.
  }
  showReading(entriesByDate.get(displayedDate));
});
byId("post-guide").addEventListener("click", () => openGuide(entriesByDate.get(displayedDate)));
byId("map-guide").addEventListener("click", () => openGuide(mapDay));
byId("guide-close").addEventListener("click", () => guideDialog.close());
byId("guide-language").addEventListener("click", () => {
  guideEnglish = !guideEnglish;
  drawGuide();
});
byId("map-scale").addEventListener("click", (event) => {
  wholeCountry = !wholeCountry;
  event.currentTarget.setAttribute("aria-pressed", String(wholeCountry));
  setJapanese(event.currentTarget, wholeCountry ? label("訪れた場所", "已到地点") : label("日本全体", "查看全图"));
  drawMap();
});

like.addEventListener("click", () => {
  if (!displayedDate) return;
  if (likedDates.has(displayedDate)) likedDates.delete(displayedDate);
  else likedDates.add(displayedDate);
  try {
    localStorage.setItem(likesKey, JSON.stringify([...likedDates]));
  } catch {
    // The current tab can still show likes when persistent storage is unavailable.
  }
  showLike();
});

window.addEventListener("keydown", (event) => {
  if (byId("feed").hidden || guideDialog.open || event.target === readingLevel ||
      event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    event.preventDefault();
    stepDay(event.key === "ArrowUp" ? 1 : -1);
  }
});

window.addEventListener("hashchange", route);
setStoryLanguage();
route();

const rssDialog = byId("rss-dialog");
const rssUrl = byId("rss-url");
const rssCopy = byId("rss-copy");
byId("rss-link").addEventListener("click", event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !rssDialog.showModal) return;
  event.preventDefault();
  rssUrl.value = event.currentTarget.href;
  rssCopy.textContent = "URL をコピー";
  rssDialog.showModal();
});
rssUrl.addEventListener("click", () => rssUrl.select());
rssCopy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(rssUrl.value);
    rssCopy.textContent = "コピーしました";
  } catch {
    rssUrl.focus();
    rssUrl.select();
    setJapanese(rssCopy, "手動でコピーしてください");
  }
});
