"use strict";

// Supplement numbered vocabulary with names and nouns only when both forms occur.
const pairReading = (() => {
  const nouns = `中之島=Nakanoshima
建物=building
写真=photo/photos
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
だし=broth/stock
カウンター=counter
関東煮=Kanto-daki/Kantodaki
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
山=mountains/mountain
ビル=buildings
生駒山=Mount Ikoma
夜=night
手=hands/hand/palms/cooks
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
店=shop/shops
御幸通=Miyuki Street
小銭入れ=purse
トレー=trays
銀色=silver
四天王寺=Shitennoji
石=stone/rocks/stones
字=characters
めがね=glasses
眼鏡=glasses
鳥居=torii/gate
石柱=pillar
漢字=characters
西門=west gate
文字=characters/text
寺=temple
名前=name
地図=map
池=pond
ノート=notebook
木=trees/tree/wooden
絵=picture/sketch
慶沢園=Keitakuen
線=lines/line
景色=scenery/view
膝=lap
枝=branch
鉛筆=pencil
四阿=pavilion
柱=pillars
松=pines
窓=windows/window
ジャンジャン横丁=Janjan Yokocho/alley
看板=signs/sign
キャラクター=character
楽器=instrument
通天閣=Tsutenkaku
三味線=shamisen
横丁=alley
ジャンジャン=Janjan
音=sound/music/sounds
客=customers
路地=alleys/alley
一歩=step/one step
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
街=city/town
駅=station
木々=trees
道のり=walk
道=roads/streets/road/path/walk
海=sea
風=wind/breeze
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
五重塔=five-story pagoda/pagoda
塔=tower/pagoda
オムライス=omurice
十二支=zodiac
中村屋=Nakamuraya
コロッケ=croquette/croquettes
屋台=stall
都島=Miyakojima
蕪村もなか=Buson monaka
石灯籠=stone lantern
山芋=yam/mountain yam
天王寺かぶら=Tennoji turnip
浅漬け=lightly pickled
天王寺=Tennoji
釣鐘まんじゅう=bell cakes/bell-shaped sweet
揚げたて=freshly fried
串カツ=kushikatsu/skewer
朝市=morning market
海鮮丼=seafood rice bowl
獅子殿=Lion Hall
きつねうどん=Kitsune udon
たこ焼き=takoyaki
軒下=under the eaves
夫婦善哉=Meoto zenzai
黒門市場=Kuromon
まぐろ=tuna
坂=sloping
昆布=kelp/kombu
会津屋=Aizuya
ラヂオ焼き=rajio-yaki
新神戸駅=Shin-Kobe Station
滝=falls/waterfalls
玉子焼=tamagoyaki/tamago-yaki/Tamago-yaki
明石=Akashi
生姜醤油=ginger soy sauce
小豆あん=red bean paste/red bean
五味の市=Gomi Market
冬=winter
カキオコ=kakioko/oyster okonomiyaki
沢の池=Sawa-no-Ike Pond
唯心山=Yuishinzan/Yūishinzan Hill
岡山=Okayama
ばらずし=bara-zushi/sushi
総社=Soja/Sōja
パン=bread
境内=shrine grounds/temple grounds
ほか=alongside
よそ=ignored
おかげ=so
はず=meant
ころ=while
ごと=each
あまり=so
より=than
それから=then
舞台=stage
正面=front
上下=upper and lower
歯=teeth
間=between/gaps/among
床=floor
前=in front of/in front/outside/front/before
横=sideways/beside
画面=screen/frame
つもり=thought/intending
上=above/overhead/on/up
上端=top edge
何度も=repeatedly
レンガ=brick
半円=semicircular
目=eyes/eye/gaze
何本も=several
御影石=granite
デザイン=design
建築家=architect
辰野金吾=Tatsuno Kingo
名=name
辰野式=Tatsuno style
レストラン=restaurant
牛肉=beef
デミグラスソース=demi-glace
オムレツ=omelet
今度=next time
外=outside
卵=egg/eggs
ソース=sauce
一緒=together/with/and
何=what
私=my/I
あれ=it
遠く=far/distant/afar
反り=curve
歩み=steps
南=south/southbound
表大門=main gate
下=under/below/down/bottom/underside
方角=directions
方位盤=dial
自分=your/my
干支=zodiac animal
どこ=where
南森町駅=Minamimorimachi Station
天神橋筋商店街=Tenjinbashisuji Shopping Street
右手=right
帰り=way back/trip home
一つ=one/a piece
向こう=beyond/across/in the distance
近く=near/nearby/by/closer
裏=behind
人=people
そば=near/by/beside/close to
先客=customers already there
邪魔=nuisance
端=edge/corner/end
明かり=lights/light
裏手=behind
北側=north
裏天満ちょうちん通り=Ura-Tenma Lantern Street
店の人たち=shopkeepers
一つずつ=one by one
通り=street
入口=entrance
黄色=yellow
何列=rows
池田町=Ikedacho
権兵衛=Gonbei
厚揚げ=fried tofu
牛すじ=beef tendon
会計=bill
数=number
何羽も=many
ところ=where/spot/hall
足=feet/foot/pace
歩幅=steps/pace
横目=sideways glance/watching
方=side/toward/direction
貯木場=timber yard
大川=Okawa
東岸=east bank
ビーチ=Beach
木材=timber
場所=place/spot/where/stop
淀川=Yodo River
岸=bank
約=about
140メートル=140 meters
遊歩道=promenade/walkway
境目=boundary
やすい=easily
和菓子店=traditional sweets shop
冨久屋=Fukuya
毛馬=Kema
俳人=poet
与謝蕪村=Yosa Buson
かぶ=turnip/turnips
皮=wafer/shell
あん=bean paste/filling
求肥=mochi
たび=each time/every time
ここ=here
手前=before/in front/nearest
繰り返し=repeat
一本=one/each/one by one
昔=old/once
図面=plans
もと=from
地元=local/locals
町人=merchants
天満橋駅=Temmabashi Station
向かい=opposite
永田屋昆布=Nagata-ya Kombu
黒潮=Kuroshio
北海道=Hokkaido
道南=southern
真昆布=kelp
直火=direct heat
鹿児島=Kagoshima
節=dried
でんぶ=flakes
品=product
ご飯=rice
お茶漬け=ochazuke
船着場=landing
どれ=which
何種類=many kinds
店先=storefront/storefronts/shops/stall/outside
もの=what
葉っぱ=leafy
隣=beside/next/neighboring
角切り=diced/cubes
葉もの=leafy
歯ごたえ=crunch/bite
店の人=vendor
最初=first
一品=item
一条通り=Ichijo Street
北=north
50メートル=50 meters
大阪コリアタウン歴史資料館=Osaka Koreatown History Museum
常設展=permanent exhibition
1960年代=1960s
朝鮮市場=Korean market
表通り=main street
経緯=how
桃谷=Momodani
北田商店=Kitada Store
白菜=cabbage
ねばり=sticky texture
ヤンニョン=yangnyeom seasoning
辛み=heat
入り口=entrance
一文字ずつ=one by one
最後=finally/end
初め=at first
末尾=end
途中=way/while
西=west/western
西入口=west entrance
1294年=1294
建立=dates to
横材=beams/beam
芯=cores
銅板=copper
中央=middle/center
額=plaque
奥=far end/behind/farther back
朱色=vermilion
極楽門=Gokuraku Gate
辺り=area
発祥=originate
なにわ=Naniwa
伝統野菜=traditional vegetable
根=root
葉=leaves
塩=salt
食感=textures
一口=one bite
参道=approach/path
漬物屋=pickle shop
休憩所=rest area/shelter
先=first/beyond/past
ふち=bank
窓枠=window frame
幹=trunk
水面=water
まわり=around
角度=angles
飛び石=stepping stones
小島=island
沢渡=crossing
臼=mortars
形=shape
背景=background
2013年=2013
鐘=bell
お菓子=sweets
カステラ生地=sponge cake
こしあん=bean paste
庭園=garden
天王寺公園=Tennoji Park
てんしば=Tenshiba
産直=farmers
頭=head
北口=north entrance
来太郎=Kitaro
通称=nickname
由来=take
アーケード=arcade
新世界=Shinsekai
肉=meat
野菜=vegetables
衣=batter
みんな=everyone/people
一度=once
飲み屋=bars
うどん=udon
大股=one long stride
足元=feet
木津卸売市場=Kizu Wholesale Market
一般客=anyone
日程=schedule
魚介=seafood
刺身=sashimi
次=next time/next/then/after
朝ご飯=breakfast
日=day/days
魚=fish
木津=Kizu
後ろ=back/behind/around
寸前=just before
油揚げ=tofu
難波=Namba
後=after
いつの間にか=soon
中=inside/among/in
視界=view
手すり=railing
行方=course
川沿い=riverside/riverwalk/along the river
戎橋=Ebisu Bridge
くぼみ=hollows
鉄板=griddle
生地=batter
たこ=octopus
道頓堀=Dotonbori
お寺=temple
ちょうちん=lanterns
願い=wish
石畳=stone-paved
列=rows
角=corner/turn
法善寺=Hozenji
小豆=azuki beans
ぜんざい=soup
一人分=one portion
二つ=two
お椀=bowls
くし=skewers
一本ずつ=one by one
これ=one
途端=just
焼き色=browning/color
種類=kind
値札=price tags
わさび=wasabi
丼=bowl
紙ぶくろ=paper bag
早足=brisk/quicker
横断歩道=crosswalk
振れ幅=size of its swing
勾配=slope
弱火=low heat
いっしょ=together/with
町=city/town
広場=plaza
流れ=flow/crowd
今日=today
到着=arrived
匂い=smell
人波=crowd
旅先=destination
実感=feeling
谷町六丁目=Tanimachi Rokuchome
魚屋=fishmongers
普段=everyday
買い物=shopping
品ぞろえ=selection
料理=dishes
味=flavor/flavors
来歴=history
こんにゃく=konjac
中身=fillings
一日=day
梅田=Umeda
堂島川=Dojima
土佐堀川=Tosabori
中央公会堂=Central Public Hall
1918年=1918
れんが=brick
水辺=waterfront/water
近代建築=modern architecture
街並み=streetscape
はし=bridge
木立=trees
こちら=me
姿=figure/appearance/outline
布引の滝=Nunobiki Falls
一か所=one site
雌滝=Mentaki
鼓滝=Tsuzumigataki
夫婦滝=Meotodaki
雄滝=Ontaki
呼び名=collective name
山側=mountain side/behind
順=order
変化=changing/difference
公園=park
散歩=walk
旧=old/former
教会=church
ミミパイ=Mimi Pie
生田町=Ikutacho
フロインドリーブ=Freundlieb
カフェ=café
神戸ユニオン教会=Kobe Union Church
菓子=sweets
層=layers
パイ=pastry
一枚=one
山道=mountain trail
あと=after
四つ=four
何度か=several times
海沿い=waterfront
明石海峡=Akashi Strait
とき=moment/when
指=fingers/finger
舞子公園=Maiko Park
明石海峡大橋=Akashi Kaikyo Bridge
神戸=Kobe
側=side
舞子海上プロムナード=Maiko Marine Promenade
海面=sea level
47メートル=47 meters
海岸=shore
潮の流れ=tidal current
海峡=strait
神戸市=Kobe
明石焼=Akashiyaki
タコ=octopus
旅=journey
続き=part
おしろ=Himeji Castle
お城=castle
道のり=way
壁=walls
白鷺城=White Heron Castle
白漆喰=white plaster
屋根瓦=roof tiles
継ぎ目=joints
黒っぽい=dark
瓦=tiles
全体=whole
理由=why
姫路=Himeji
特徴=hallmark
具=ingredients/ingredient/toppings
一皿=dish
段=steps
ひと息=breather
遠回り=detour
行き先=destination
曲がり角=turn
町並み=streets
城下町=castle town
赤穂市立歴史博物館=Ako Municipal History Museum
義士=loyal retainers/retainers
館=hall
塩づくり=salt production
上水道=waterworks
展示=exhibits
城跡=castle ruins
周辺=around
武家=samurai
暮らし=life
塩味饅頭=shio-mi manju/sweets
和菓子=traditional sweets
落雁=rakugan
一口目=first bite
休けい所=shelter
日生=Hinase
予定=plans
気=urge
話=talk
島=islands
港町=port town
日生町漁協=Hinase fisheries cooperative
季節=seasons/seasonal
カキ=oysters
お好み焼き=okonomiyaki
観光案内=visitor guide
カキフライ=fried oysters
ソフトクリーム=soft-serve ice cream
顔=head
後楽園=Korakuen
江戸時代=Edo period
大名=feudal lord
園=garden
芝生=lawns
庭=garden
動線=route
すし飯=vinegared rice
郷土料理=local dish
まつりずし=matsuri-zushi
祭り=festivals
祝い事=celebrations
来客=guests
海老=shrimp
穴子=conger eel
祝い=festival
あそこ=ahead
おてら=temple
目印=landmark
一段ずつ=one by one
いつも=usual
備中国分寺=Bitchu Kokubunji
34メートル=34 meters
吉備路=Kibiji
畑=fields
距離=distance
県=prefectural
自転車道=cycle route
造山古墳=Tsukuriyama burial mound
吉備津神社=Kibitsu Shrine
パンわーるど総社=Pan World Soja
パン屋=bakeries
サンロード吉備路=Sun Road Kibiji
ベーカリー=bakery
食事=meal
寄り道=detour
色=color
息=breath
屋=shop/shops
脇=beside
みたい=resembling
紙=paper
ふくろ=bag
一まい=one
つけ=dipping`.split("\n").map(row => row.split("=")).sort(([a],[b]) => b.length-a.length);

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
    // A fixed expression can share one English phrase with its verb.
    const overrides = window.wordStudy.context?.[day.date + key] || {};
    for (const [word, target] of Object.entries(overrides)) {
      let start = jp.indexOf(word);
      while (start >= 0 && !free(j,start,word.length)) start = jp.indexOf(word,start+word.length);
      if (start < 0) continue;
      if (typeof target === "number") {
        if (e.some(r => r.id === target)) j.push({start, end:start+word.length, id:target});
      } else {
        const pos = text.indexOf(target);
        if (pos >= 0 && free(e, pos, target.length)) add(start,word.length,pos,target.length,"n"+start);
      }
    }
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
    // A ruby base is indivisible. Link all parts of a compound before binding either language.
    let baseOffset = 0;
    for (const child of ja.childNodes) {
      const end = baseOffset + (child.nodeType === 3 ? child.length : child.firstChild.length);
      if (child.nodeType !== 3) {
        const ids = new Set(j.filter(r => r.start < end && r.end > baseOffset).map(r => r.id));
        if (ids.size > 1) {
          const shared = ids.has(selected) ? selected : ids.values().next().value;
          for (const part of [...j,...e]) if (ids.has(part.id)) part.id = shared;
        }
      }
      baseOffset = end;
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
