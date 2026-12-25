"""Print the player cards (one full-page jukebox per card) from web/data.js.

Usage: python tools/make_cards.py "<path to Jukebox Bingo kit folder>" [genre id...]
Requires: playwright (chromium) and pymupdf
"""
import json, os, re, sys

import pymupdf
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = "file:///" + os.path.join(ROOT, "tools", "print", "cards.html").replace("\\", "/")
FILES = {"disney": "Disney", "country": "Country", "rock": "Rock", "pop": "Pop",
         "motown": "Motown", "hiphop": "90s Hip Hop", "dadrock": "Dad Rock", "metal": "Metal", "hits2000": "2000s Hits"}


def load_data():
    with open(os.path.join(ROOT, "web", "data.js"), encoding="utf-8") as f:
        s = f.read()
    return json.loads(s[s.index("["):s.rindex("]") + 1])


def squash(s):
    return re.sub(r"[\s\u00ad\u2010-]", "", s)


def verify(path, genre):
    """Every printed square must hold the song the app expects there."""
    doc = pymupdf.open(path)
    assert len(doc) == len(genre["cards"]), f"{path}: {len(doc)} pages"
    left, top, cw, ch = 89 * .75, 331 * .75, 128.4 * .75, 107.4 * .75
    for page, card in zip(doc, genre["cards"]):
        for i, si in enumerate(card):
            x, y = left + (i % 5) * cw, top + (i // 5) * ch
            got = squash(page.get_text(clip=pymupdf.Rect(x, y, x + cw, y + ch)))
            song = None if si is None else genre["songs"][si]
            want = ["FREE"] if song is None else [squash(song["title"]), squash(song["sub"])]
            assert all(w in got for w in want), f"{path} page {page.number + 1} square {i}: {want} not in {got!r}"


def main(kit, *only):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for genre in load_data():
            if only and genre["id"] not in only:
                continue
            page = browser.new_page(viewport={"width": 816, "height": 1056})
            page.goto(f"{PAGE}?genre={genre['id']}")
            page.wait_for_selector("body[data-ready]")
            assert page.locator("[data-overflow]").count() == 0, "text does not fit a square"
            path = os.path.join(kit, f"{FILES[genre['id']]} - Player Cards.pdf")
            page.pdf(path=path, prefer_css_page_size=True, print_background=True)
            page.close()
            verify(path, genre)
            print(f"{path}: {len(genre['cards'])} cards, {os.path.getsize(path) // 1024} KB")
        browser.close()


if __name__ == "__main__":
    main(*sys.argv[1:] if len(sys.argv) > 1 else [r"C:\Users\jason\OneDrive\Documents\Jukebox Bingo"])
