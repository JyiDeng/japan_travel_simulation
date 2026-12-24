"use strict";

const showWords = (() => {
  const groups = {
    all: "すべて", godan: "五段《ごだん》動詞《どうし》", ichidan: "一段《いちだん》動詞《どうし》",
    irregular: "不規則《ふきそく》動詞《どうし》", i: "い形容詞《けいようし》", na: "な形容詞《けいようし》",
    adv: "副詞《ふくし》", prenominal: "連体詞《れんたいし》", conjunction: "接続詞《せつぞくし》",
    interjection: "感動詞《かんどうし》", phrase: "表現《ひょうげん》"
  };
  const ruby = /([\p{Script=Han}々〇]+)《([ぁ-ゖー]+)》/gu;
  const plain = text => text.replace(ruby, "$1");
  const reading = text => text.replace(ruby, "$2");
  const node = (tag, marked = "") => {
    const el = document.createElement(tag);
    setJapanese(el, plain(marked), null, marked);
    return el;
  };
  const list = document.getElementById("word-list");
  const examples = document.getElementById("word-examples");
  const search = document.getElementById("word-search");
  const level = document.getElementById("word-level");
  const filters = document.getElementById("word-groups");
  const chosen = new Set();
  let memoOnly = false;
  let selected, filter = "all", words;

  function source(day, key) {
    if (key === "caption") return {ja: day.caption};
    if (key === day.japanese_level) return {ja: day.text_ja};
    if (day.readings[key]) return day.readings[key];
    const note = day.guide[Number(key.match(/\d+$/)[0])];
    return key.startsWith("title") ? {ja: note.title_ja} : note;
  }

  function collect(days) {
    const index = new Map();
    for (const day of days) {
      for (const [key, rows] of Object.entries(day.vocabulary || {})) {
        for (const [position, [category, term, form, start]] of rows.entries()) {
          const group = term === "あの" && day.date === "2026-12-22" && key === "N1" ? "prenominal" : category;
          const id = group + "/" + term;
          if (!index.has(id)) index.set(id, {group, term, id, rank: window.wordStudy.levels[term], uses: []});
          index.get(id).uses.push({day, key, form, start, number: position + 1});
        }
      }
    }
    return [...index.values()].sort((a,b) => reading(a.term).localeCompare(reading(b.term), "ja"));
  }

  function select(word, button) {
    list.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
    selected = word.id;
    examples.replaceChildren(node("small", groups[word.group] + (word.rank ? " · 目安《めやす》 " + word.rank : "")), node("h2", word.term));
    const gloss = window.wordStudy.gloss[word.term];
    if (gloss) {
      const meanings = document.createElement("ol");
      meanings.lang = "en";
      for (const sense of gloss.split("|")) {
        const item = document.createElement("li");
        item.textContent = sense;
        meanings.append(item);
      }
      examples.append(meanings);
    }
    for (const {day, key, number} of word.uses) {
      const {ja} = source(day, key);
      const block = node("article");
      const label = key === "caption" ? "タイトル" : key.startsWith("N") ? key : "メモ";
      const link = node("a", day.date.replaceAll("-", ".") + "  ·  " + label + "  ↗");
      link.href = "#day/" + day.date + "/" + key;
      const sentence = node("p");
      setJapanese(sentence, ja, day);
      block.append(link, sentence);
      if (window.wordStudy.texts[day.date + key]) {
        const line = document.createElement("p");
        line.lang = "en";
        pairReading(sentence, line, day, key, number);
        block.append(line);
      }
      examples.append(block);
    }
    examples.scrollTop = 0;
  }

  function update() {
    const query = search.value.trim().normalize("NFKC");
    const matches = [];
    const counts = {all: 0};
    for (const word of words) {
      if (chosen.size && !chosen.has(word.rank)) continue;
      const termMatch = plain(word.term).includes(query) || reading(word.term).includes(query) ||
        window.wordStudy.gloss[word.term]?.toLowerCase().includes(query.toLowerCase());
      const uses = word.uses.filter(({key, form}) =>
        (termMatch || form.includes(query)) &&
        (!memoOnly || /^(guide|title)/.test(key)));
      if (!uses.length) continue;
      counts.all++;
      counts[word.group] = (counts[word.group] || 0) + 1;
      if (filter === "all" || filter === word.group) matches.push({...word, uses});
    }
    for (const button of filters.children) {
      button.setAttribute("aria-pressed", String(button.value === filter));
      button.lastChild.textContent = counts[button.value] || 0;
    }
    document.getElementById("word-count").textContent = matches.length;
    examples.replaceChildren();
    list.replaceChildren();
    list.scrollTop = 0;
    for (const word of matches) {
      const button = node("button");
      button.type = "button";
      button.setAttribute("aria-pressed", "false");
      button.append(node("strong", word.term), node("small", [word.rank, groups[word.group]].filter(Boolean).join(" · ")));
      button.onclick = () => select(word, button);
      list.append(button);
    }
    if (!matches.length) {
      list.append(node("p","みつかりませんでした。"));
      return;
    }
    const pos = Math.max(0, matches.findIndex(w => w.id === selected));
    select(matches[pos], list.children[pos]);
    if (pos) list.children[pos].scrollIntoView({block:"nearest"});
  }

  return days => {
    if (words) return;
    words = collect(days);
    for (const [key, title] of Object.entries(groups)) {
      if (key !== "all" && !words.some(w => w.group === key)) continue;
      const button = node("button", title);
      button.type = "button";
      button.value = key;
      button.append(node("small"));
      button.onclick = () => { filter = key; update(); };
      filters.append(button);
    }
    level.onclick = event => {
      const button = event.target.closest("button");
      if (!button) return;
      const key = button.value;
      if (key === "guide") memoOnly = !memoOnly;
      else if (key === "all") chosen.clear();
      else if (chosen.has(key)) {
        if (chosen.size === 1) return;
        chosen.delete(key);
      } else chosen.add(key);
      for (const option of level.children) {
        const active = option.value === "guide" ? memoOnly :
          option.value === "all" ? !chosen.size : chosen.has(option.value);
        option.setAttribute("aria-pressed", String(active));
      }
      update();
    };
    for (const option of level.querySelectorAll("[value^=N]")) option.setAttribute("aria-pressed", "false");
    search.oninput = update;
    update();
  };
})();
