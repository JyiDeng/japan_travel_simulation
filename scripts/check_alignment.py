"""Check bilingual hover targets in the rendered diary with Playwright and Chrome."""
from pathlib import Path

from playwright.sync_api import sync_playwright


def main():
    url = (Path(__file__).resolve().parents[1] / "index.html").as_uri()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        page = browser.new_page()
        page.goto(url + "#day/2026-12-13/guide0")
        page.wait_for_selector("#guide-sections p:lang(en)")
        result = page.evaluate(r"""() => {
          let passages = 0, targets = 0;
          const missing = [];
          for (const day of window.TRAVEL_DAYS) {
            function check(key, ja, en) {
              const original = document.createElement('p');
              const english = document.createElement('p');
              setJapanese(original, ja, day);
              english.textContent = en;
              pairReading(original, english, day, key);
              passages++;
              const report = text => missing.push([day.date, key, text]);
              if (english.textContent !== en) report('Translation mismatch');
              for (const node of original.childNodes) {
                if (!node.dataset?.pair && /[\p{Script=Han}ァ-ヶ0-9]/u.test(node.textContent))
                  report(node.textContent);
              }
              for (const [a,b] of [[original,english],[english,original]]) {
                for (const part of a.querySelectorAll('[data-pair]')) {
                  if (a === english) targets++;
                  const other = b.querySelector('[data-pair="' + part.dataset.pair + '"]');
                  part.dispatchEvent(new PointerEvent('pointerenter'));
                  if (!other?.classList.contains('paired-hover')) report(part.textContent);
                  part.dispatchEvent(new PointerEvent('pointerleave'));
                  if (b.querySelector('.paired-hover')) report('Highlight remained');
                }
              }
            }
            check(day.japanese_level, day.text_ja, day.text_en);
            for (const [key, row] of Object.entries(day.readings)) check(key, row.ja, row.en);
            day.guide.forEach((row, i) => {
              check('title'+i, row.title_ja, row.title_en);
              check('guide'+i, row.ja, row.en);
            });
          }
          return {passages, targets, missing};
        }""")
        assert not result["missing"], result
        print(result)
        section = page.locator("#guide-sections section").first
        japanese = section.locator("p:not([lang])")
        english = section.locator("p:lang(en)").last
        for word, phrase in [
            ("境内", "shrine grounds"), ("獅子殿", "Lion Hall"), ("口", "mouth"),
            ("正面", "front"), ("上下", "upper and lower"), ("歯", "teeth"),
            ("間", "between"), ("床", "floor"), ("舞台", "stage")
        ]:
            tokens = japanese.locator("ruby").filter(has_text=word)
            assert tokens.count() == (2 if word == "舞台" else 1), word
            for i, token in enumerate(tokens.all()):
                token.hover()
                assert english.locator(".paired-hover").all_text_contents() == [phrase], word
                target = english.locator("[data-pair]").filter(has_text=phrase).nth(i)
                target.hover()
                assert "paired-hover" in token.get_attribute("class"), word
        browser.close()


if __name__ == "__main__":
    main()
