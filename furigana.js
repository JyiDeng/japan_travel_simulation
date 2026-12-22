"use strict";

const setJapanese = (() => {
  const labels = [
    "単語帳《たんごちょう》", "旅《たび》の単語帳《たんごちょう》",
    "旅《たび》のアルバム",
    "写真《しゃしん》",
    "この旅《たび》について",
    "地図《ちず》",
    "RSSで購読《こうどく》",
    "毎日《まいにち》の写真《しゃしん》と日記《にっき》を、N5 から N1 までの日本語《にほんご》と英訳《えいやく》で読《よ》めます。下《した》の URL を RSS リーダーに登録《とうろく》してください。",
    "RSS を開《ひら》く ↗",
    "大阪《おおさか》・御堂筋《みどうすじ》　AI合成《ごうせい》 ·",
    "大阪《おおさか》暮《ぐ》らしの旅日記《たびにっき》",
    "大阪《おおさか》で暮《く》らしています。日本《にほん》の暮《く》らしや文化《ぶんか》が好《す》きで、休《やす》みの日《ひ》はよく商店街《しょうてんがい》を歩《ある》きます。古《ふる》い喫茶店《きっさてん》のマッチ箱《ばこ》を集《あつ》めていたら、いつの間《ま》にか紅茶《こうちゃ》の缶《かん》がいっぱいになりました。",
    "一日一枚《いちにちいちまい》、旅《たび》の写真《しゃしん》に短《みじか》い日記《にっき》を添《そ》えています。地図《ちず》を開《ひら》くと、私《わたし》がどこを歩《ある》いてきたか分《わ》かります。",
    "右《みぎ》 −4.25 D、左《ひだり》 −4.75 D。朝《あさ》はスマホのカメラを使《つか》ってめがねを探《さが》します。",
    "赤《あか》い手帳《てちょう》",
    "初《はじ》めて聞《き》いたことばと、次《つぎ》に食《た》べたいものを書《か》きます。食《た》べ物《もの》のページだけ、もう二冊目《にさつめ》です。",
    "弱点《じゃくてん》",
    "焼《や》きたての看板《かんばん》。電車《でんしゃ》を一本《いっぽん》逃《のが》したことがあります。",
    "日本語《にほんご》で読《よ》んでみよう",
    "ひとつの日記《にっき》、五《いつ》つの読《よ》み方《かた》",
    "写真《しゃしん》の下《した》で N5 から N1 まで選《えら》べます。どれを選《えら》んでも、同《おな》じ日《ひ》に私《わたし》が体験《たいけん》したことです。選《えら》んだレベルはこのブラウザに保存《ほぞん》されます。「英訳《えいやく》を見《み》る」を押《お》すと、そのレベルの英文《えいぶん》も読《よ》めます。",
    "ここで黒門市場《くろもんいちば》の日記《にっき》を読《よ》み比《くら》べてみてください。ここでの切《き》り替《か》えは、いつもの設定《せってい》には影響《えいきょう》しません。",
    "難《むずか》しさは",
    "日本語能力試験《にほんごのうりょくしけん》（JLPT）",
    "を参考《さんこう》にした目安《めやす》です。試験《しけん》の公式例文《こうしきれいぶん》ではありません。",
    "黒門市場《くろもんいちば》の写真《しゃしん》を見《み》る ↗",
    "写真《しゃしん》のハートは、このブラウザだけに残《のこ》るお気《き》に入《い》りです。もう一度《いちど》押《お》すと外《はず》せます。ほかの人《ひと》には見《み》えません。",
    "みのりは架空《かくう》の旅人《たびびと》です。実際《じっさい》の街《まち》の写真《しゃしん》をもとに AI で人物《じんぶつ》や風景《ふうけい》を合成《ごうせい》しています。看板《かんばん》の文字《もじ》や店先《みせさき》の様子《ようす》など、現地《げんち》と異《こと》なる部分《ぶぶん》があります。",
    "英訳《えいやく》を見《み》る",
    "旅《たび》のメモ",
    "AI合成《ごうせい》 ·",
    "今月《こんげつ》",
    "旅《たび》の地図《ちず》",
    "日本全体《にほんぜんたい》",
    "点線《てんせん》は訪問順《ほうもんじゅん》",
    "国土地理院《こくどちりいん》・地理院《ちりいん》タイル",
    "地図《ちず》に表示《ひょうじ》できる写真《しゃしん》はまだありません。",
    "背景地図《はいけいちず》を読《よ》み込《こ》めませんでした。",
    "写真《しゃしん》を見《み》る",
    "英語《えいご》",
    "閉《と》じる",
    "このブラウザのお気《き》に入《い》りから外《はず》す",
    "このブラウザに保存《ほぞん》",
    "英訳《えいやく》を閉《と》じる",
    "日記《にっき》を書《か》いたときは",
    "読《よ》むレベル",
    "の旅《たび》の写真《しゃしん》",
    "日本語《にほんご》",
    "日記《にっき》を書《か》いたときのレベル",
    "短《みじか》い文《ぶん》で、目《め》の前《まえ》にあるものを伝《つた》えます。",
    "動作《どうさ》をつないで、そのあとどうなったかを伝《つた》えます。",
    "何《なに》かをしているうちに気持《きも》ちが変《か》わる様子《ようす》を描《えが》きます。",
    "気持《きも》ちが変《か》わった瞬間《しゅんかん》を、細《こま》かな描写《びょうしゃ》とともに伝《つた》えます。",
    "言葉《ことば》の選《えら》び方《かた》や言《い》い回《まわ》しで、迷《まよ》いの微妙《びみょう》な変化《へんか》を表《あらわ》します。",
    "訪《おとず》れた場所《ばしょ》"
  ];
  const days = new Map();
  const pattern = /([\p{Script=Han}々〇]+)《([ぁ-ゖー]+)》/gu;
  const weekday = {日:"にち", 月:"げつ", 火:"か", 水:"すい", 木:"もく", 金:"きん", 土:"ど"};
  labels.push("手動《しゅどう》でコピーしてください");
  for (const [kanji, kana] of Object.entries(weekday)) labels.push(kanji + "《" + kana + "》");

  function index(lines) {
    return new Map(lines.map(line => [line.replace(pattern, "$1"), line]));
  }
  const ui = index(labels);
  function marked(text, day) {
    if (day) {
      if (!days.has(day)) days.set(day, index(day.furigana || []));
      const line = days.get(day).get(text);
      if (line) return line;
    }
    const date = text.match(/^(\d+)年(\d+)月(?:(\d+)日（(.)）)?$/);
    if (date) {
      const [, year, month, n, w] = date;
      const head = year + "年《ねん》" + month + "月《がつ》";
      if (!n) return head;
      const special = {1:"ついたち",2:"ふつか",3:"みっか",4:"よっか",5:"いつか",6:"むいか",
        7:"なのか",8:"ようか",9:"ここのか",10:"とおか",14:"じゅうよっか",20:"はつか",24:"にじゅうよっか"};
      const dayText = special[n] ? n + "日《" + special[n] + "》" : n + "日《にち》";
      return head + dayText + "（" + ui.get(w) + "）";
    }
    const base = text.replace(/ N[1-5]$/, "");
    return ui.has(base) ? ui.get(base) + text.slice(base.length) : text;
  }

  function render(node, day, annotated) {
    const raw = node.data;
    const text = raw.trim();
    if (!/\p{Script=Han}/u.test(text)) return;
    const line = raw.replace(text, () => annotated || marked(text, day));
    const fragment = document.createDocumentFragment();
    let offset = 0;
    for (const match of line.matchAll(/((?<!\d)(?:[1-9]|10|14|20|24)日|[\p{Script=Han}々〇]+)《([ぁ-ゖー]+)》/gu)) {
      fragment.append(line.slice(offset, match.index));
      const ruby = document.createElement("ruby");
      const rt = document.createElement("rt");
      rt.textContent = match[2];
      ruby.append(match[1], rt);
      fragment.append(ruby);
      offset = match.index + match[0].length;
    }
    if (offset) {
      fragment.append(line.slice(offset));
      node.replaceWith(fragment);
    }
  }

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => render(node));
  const key = "travel-album.furigana";
  const buttons = document.querySelectorAll(".kana");
  function toggle(on) {
    document.documentElement.classList.toggle("with-kana", on);
    buttons.forEach(button => button.setAttribute("aria-pressed", String(on)));
  }
  let enabled = true;
  try { enabled = localStorage.getItem(key) !== "off"; } catch {}
  toggle(enabled);
  buttons.forEach(button => button.addEventListener("click", () => {
    enabled = !enabled;
    toggle(enabled);
    try { localStorage.setItem(key, enabled ? "on" : "off"); } catch {}
  }));
  return (element, value, day, annotated) => {
    element.textContent = value;
    if (element.firstChild) render(element.firstChild, day, annotated);
  };
})();
