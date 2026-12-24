"use strict";

// Supplement numbered vocabulary with names and nouns only when both forms occur.
const pairReading = (() => {
  const nouns = `中之島=Nakanoshima
建物=building
写真=photo
空=sky
大阪市中央公会堂=Osaka City Central Public Hall/hall
公会堂=hall
スマホ=phone
右=right
左=left
屋根=roofs/roof
両方=both
赤=red
白=white
アーチ=arch
真ん中=center
左右=two sides
傾き=tilt
大阪天満宮=Osaka Tenmangu
門=gate
腕=arm
なわ=rope
しめ縄=sacred rope/rope
ピンク=pink
旗=flags
何人=how many people
天満市場=Tenma Market
お店=shop
布=cloth
おでん=oden
におい=aroma
香り=aroma/scent
のれん=curtain
だし=broth
カウンター=counter
関東煮=Kanto-daki
裾=hem
靴=shoes
大根=daikon
川=river
砂浜=beach
砂=sand
鳥=birds/bird
桜ノ宮=Sakuranomiya
水際=water’s edge
水=water
波=waves
雲=clouds
山=mountains
ビル=buildings
生駒山=Mount Ikoma
夜=night
手=hands
橋=bridge
光=lights/light
八軒家浜=Hachikenyahama
両手=both hands
口元=mouth
口=mouth
指先=fingertips
柵=railing
電車=train
生野=Ikuno
キムチ=kimchi
さいふ=wallet
店=shop
御幸通=Miyuki Street
小銭入れ=purse
トレー=trays
銀色=silver
四天王寺=Shitennoji
石=stone
字=characters
めがね=glasses
眼鏡=glasses
鳥居=gate
石柱=pillar
漢字=characters
西門=west gate
文字=characters/text
寺=temple
名前=name
地図=map
池=pond
ノート=notebook
木=trees/tree
絵=picture/sketch
慶沢園=Keitakuen
線=line
景色=view
膝=lap
枝=branch
鉛筆=pencil
四阿=pavilion
柱=pillars
松=pines
窓=window
ジャンジャン横丁=Janjan Yokocho/alley
看板=signs/sign
キャラクター=character
楽器=instrument
通天閣=Tsutenkaku
三味線=shamisen
横丁=alley
ジャンジャン=Janjan
音=sound
客=customers
路地=alley
一歩=step
市場=market
通路=aisle
天井=ceiling
水たまり=puddle
獅子=lion
両耳=both ears
耳=ears
シャッター=shutter
船=boats/boat
提灯=lanterns
明日=tomorrow
串=skewers/skewer
紙袋=paper bag
商店街=shopping street/arcade
大阪駅=Osaka Station
大阪=Osaka
長屋=row houses
空堀=Karahori
昆布屋=kombu shop
友だち=friend
森=woods
街=city
駅=station
木々=trees
道=road/path
海=sea
風=wind
舞子=Maiko
カメラ=camera
コート=coat
水平線=horizon
姫路城=Himeji Castle
城=castle
博物館=museum
赤穂=Ako
時間=time
お茶=tea
港=harbor
天守=keep
田んぼ=rice fields/fields
五重塔=pagoda
塔=pagoda
オムライス=omurice
十二支=zodiac
中村屋=Nakamuraya
コロッケ=croquette/croquettes
屋台=stall
都島=Miyakojima
蕪村もなか=Buson monaka
石灯籠=stone lantern
山芋=mountain yam/yam
天王寺かぶら=Tennoji turnip
浅漬け=lightly pickled
天王寺=Tennoji
釣鐘まんじゅう=bell-shaped sweet
揚げたて=freshly fried
串カツ=skewer
朝市=morning market
海鮮丼=seafood rice bowl
獅子殿=lion stage
きつねうどん=Kitsune udon
たこ焼き=takoyaki
軒下=under the eaves
夫婦善哉=Meoto zenzai
黒門市場=Kuromon
まぐろ=tuna
坂=sloping
昆布=kombu
会津屋=Aizuya
ラヂオ焼き=rajio-yaki
新神戸駅=Shin-Kobe Station
滝=waterfalls
玉子焼=Tamago-yaki
明石=Akashi
生姜醤油=ginger soy sauce
小豆あん=red bean
五味の市=Gomi Market
冬=winter
カキオコ=oyster okonomiyaki
沢の池=Sawa-no-Ike Pond
唯心山=Yūishinzan Hill
岡山=Okayama
ばらずし=sushi
総社=Sōja
パン=bread`.split("\n").map(row => row.split("=")).sort(([a],[b]) => b.length-a.length);

  return (ja, en, day, key, selected) => {
    const study = window.wordStudy.texts[day.date + key] || en.textContent;
    if (!study) return;
    const rows = day.vocabulary?.[key] || [];
    const jp = [...ja.childNodes].map(el => el.nodeType === 3 ? el.data : el.firstChild.data).join("");
    const j = [], e = [];
    function add(start, length, pos, size, id) {
      j.push({start, end:start+length, id});
      e.push({start:pos, end:pos+size, id});
    }
    let text = "", cursor = 0;
    for (const match of study.matchAll(/\[(\d+) ([^\]]+)\]/g)) {
      text += study.slice(cursor, match.index);
      const id = Number(match[1]), phrase = match[2];
      const row = rows[id-1];
      if (row) add(row[3], row[2].length, text.length, phrase.length, id);
      text += phrase;
      cursor = match.index + match[0].length;
    }
    text += study.slice(cursor);
    // Nested forms such as 冷え and 冷えきって share a stem.
    for (const range of j) {
      const stem = j.find(other => other.start === range.start && other.end < range.end);
      if (stem) range.start = stem.end;
    }
    const free = (ranges, start, size) => !ranges.some(r => start < r.end && start+size > r.start);
    for (const match of jp.matchAll(/上を見/g)) {
      const up = [...text.matchAll(/look(?:ed|ing)? up\b/gi)].find(m => free(e,m.index+m[0].length-2,2));
      if (up) add(match.index,1,up.index+up[0].length-2,2,"up"+match.index);
    }
    for (const [word, options] of nouns) {
      if (!jp.includes(word)) continue;
      const pattern = new RegExp("\\b(?:" + options.replaceAll("/", "|") + ")\\b", "gi");
      for (let i = jp.indexOf(word); i >= 0; i = jp.indexOf(word, i+word.length)) {
        if (!free(j,i,word.length)) continue;
        const found = [...text.matchAll(pattern)].find(m => free(e,m.index,m[0].length));
        if (found) add(i,word.length,found.index,found[0].length,"n"+i);
      }
    }
    const groups = new Map();
    function bind(el, id) {
      if (!groups.has(id)) groups.set(id, []);
      const group = groups.get(id);
      group.push(el);
      el.dataset.pair = id;
      if (id === selected) el.classList.add("matched");
      el.onpointerenter = () => {
        if (!en.hidden) group.forEach(part => part.classList.add("paired-hover"));
      };
      el.onpointerleave = () => group.forEach(part => part.classList.remove("paired-hover"));
    }
    function annotate(parent, ranges) {
      let offset = 0;
      for (const child of [...parent.childNodes]) {
        const raw = child.nodeType === 3 ? child.data : child.firstChild.data;
        const end = offset + raw.length;
        const hits = ranges.filter(r => r.start < end && r.end > offset);
        if (hits.length && child.nodeType !== 3) bind(child,hits[0].id);
        else if (hits.length) {
          const cuts = [...new Set([offset,end,...hits.flatMap(r => [Math.max(offset,r.start),Math.min(end,r.end)])])].sort((a,b)=>a-b);
          const fragment = document.createDocumentFragment();
          for (let i=1;i<cuts.length;i++) {
            const value = raw.slice(cuts[i-1]-offset,cuts[i]-offset);
            const hit = hits.find(r => r.start <= cuts[i-1] && r.end >= cuts[i]);
            if (!hit) fragment.append(value);
            else {
              const span = document.createElement(hit.id === selected ? "mark" : "span");
              span.textContent = value;
              bind(span,hit.id);
              fragment.append(span);
            }
          }
          child.replaceWith(fragment);
        }
        offset = end;
      }
    }
    en.textContent = text;
    annotate(ja,j);
    annotate(en,e);
  };
})();
