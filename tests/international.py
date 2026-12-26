"""Run against the branch served over HTTP. No messages are submitted."""
import os
from urllib.parse import parse_qs, urlparse
from playwright.sync_api import sync_playwright

base = os.environ.get("QISONA_URL", "http://127.0.0.1:3000/qisona/").rstrip("/") + "/"
languages = ["ru", "en", "ka", "tr"]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or None)
    for width in [320, 390, 768, 1440]:
        p = browser.new_page(viewport={"width": width, "height": 844},
                             locale="fr-FR", reduced_motion="reduce")
        errors = []
        p.on("pageerror", lambda exc: errors.append(str(exc)))
        p.goto(base)
        assert p.locator("html").get_attribute("lang") == "en"
        for i, lang in enumerate(languages):
            for page in ["crm", "web", "telegram", "index"]:
                p.goto(f"{base}{page}-{lang}.html")
                assert p.locator("html").get_attribute("lang") == lang
                assert p.locator("link[hreflang]").count() == 5
                assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
            select = p.locator(".bar > .language select")
            if width <= 760:
                p.click("#hamb")
                assert p.locator("#nav select").is_visible()
                p.keyboard.press("Escape")
            for city in ["msk", "tbs", "kut"]:
                p.click(f'[data-place="{city}"]')
                p.click(".visit a")
                assert p.input_value("#place") == city
                assert p.input_value("#format") == "local"
            p.fill("#nm", "Studio & Co")
            p.locator("#need button").first.click()
            select.select_option(languages[(i+1) % 4])
            assert p.input_value("#nm") == "Studio & Co"
            assert p.input_value("#place") == "kut"
            assert p.locator("#need [aria-pressed=true]").count() == 1
            url = p.locator("#tgl").get_attribute("href")
            assert parse_qs(urlparse(url).query)["text"][0] == p.inner_text("#out")
            p.select_option("#format", "online")
            p.select_option("#place", "other")
            select.select_option(lang)
            for case in ["travion", "autoservice", "myata", "ves", "chuburu", "gratuito", "vardis", "salamuri"]:
                p.goto(f"{base}index-{lang}.html#case-{case}")
                p.wait_for_selector("#case h1")
                if case == "travion":
                    p.select_option("#city", index=2)
                select.select_option(languages[(i+1) % 4])
                if case == "travion":
                    assert p.locator("#city").evaluate("e => e.selectedIndex") == 2
                assert p.url.endswith("#case-"+case)
                assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
            print(width, lang, "OK")
        assert not errors, errors
        p.close()
    browser.close()
