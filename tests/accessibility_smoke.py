"""Optional acceptance check for the seven pages (requires Playwright; axe-core optional).
Start the local server with npm start, then:
  python tests/accessibility_smoke.py --base-url http://127.0.0.1:4173 --axe /path/to/axe.min.js
Use --chromium for a locally installed Chromium binary. No remote resources required.
"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

PAGES = ['/', '/focus', '/learn', '/decide', '/library', '/journey', '/studio']
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:4173')
parser.add_argument('--chromium')
parser.add_argument('--axe', type=Path)
args = parser.parse_args()
axe = args.axe.read_text() if args.axe else None
with sync_playwright() as pw:
    options = {'headless': True}
    if args.chromium:
        options['executable_path'] = args.chromium
    browser = pw.chromium.launch(**options)
    for lang in ['fr', 'en']:
        for width in [320, 390, 640, 768, 1366]:
            page = browser.new_page(viewport={'width': width, 'height': 844})
            for path in PAGES:
                label = (lang, width, path)
                page.goto(args.base_url.rstrip('/') + path + '?lang=' + lang)
                assert page.locator('html').get_attribute('lang') == lang, label
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), label
                page.keyboard.press('Tab')
                assert page.evaluate("document.activeElement.matches('.skip,.skip-link')"), label
                page.keyboard.press('Enter')
                assert page.evaluate("document.activeElement.id === 'main'"), label
                page.evaluate('window.scrollTo(0,600)')
                assert abs(page.locator('.hf-site-header').evaluate('e=>e.getBoundingClientRect().top')) <= 2, label
                if width <= 1280:
                    button = page.locator('.hf-menu')
                    button.focus()
                    page.keyboard.press('Enter')
                    assert button.get_attribute('aria-expanded') == 'true', label
                    page.keyboard.press('Tab')
                    assert page.locator('.hf-site-nav').evaluate('e=>e.contains(document.activeElement)'), label
                    page.keyboard.press('Escape')
                    assert button.get_attribute('aria-expanded') == 'false', label
                    assert button.evaluate('e=>e===document.activeElement'), label
                if axe and width in [390, 1366]:
                    page.evaluate(axe)
                    result = page.evaluate("""async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})""")
                    assert not result['violations'], (label, [(v['id'], [n['target'] for n in v['nodes']]) for v in result['violations']])
            page.close()
    browser.close()
print('70 responsive/keyboard page combinations passed; automated axe checks enabled:', bool(axe))
