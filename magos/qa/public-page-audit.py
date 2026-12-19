"""Explicit, read-only audit for existing Myriad Green public/approved preview URLs.
Never submits a form, creates a cart, logs in, or changes WordPress. Third-party
requests are blocked to avoid advertising/analytics calls. Evidence is local."""
import json
import sys
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from playwright.sync_api import sync_playwright

def allowed(url):
    u=urlsplit(url)
    return (u.scheme=="https" and u.hostname in {"myriadgreen.co.za","www.myriadgreen.co.za"}
            and u.port in (None,443) and not u.username and not u.password
            and not u.path.lower().startswith(("/wp-admin","/wp-login.php","/wp-json","/wc-api","/cart","/checkout","/my-account"))
            and not (set(k.lower() for k in parse_qs(u.query,keep_blank_values=True)) &
                     {"add-to-cart","remove_item","undo_item","wc-ajax","action","rest_route","_wpnonce"}))

def main():
    if len(sys.argv)!=3 or not allowed(sys.argv[1]) or urlsplit(sys.argv[1]).query or urlsplit(sys.argv[1]).fragment:
        raise SystemExit("Usage: public-page-audit.py https://myriadgreen.co.za/approved-page/ output-directory")
    url,out=sys.argv[1],Path(sys.argv[2])
    out.mkdir(parents=True,exist_ok=True)
    axe=(Path(__file__).resolve().parent/"node_modules/axe-core/axe.min.js").read_text()
    results=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        try:
            for w,h in [(390,844),(768,1024),(1440,900)]:
                # Block external and state-changing network traffic. Do not send credentials.
                context=browser.new_context(viewport={"width":w,"height":h},reduced_motion="reduce",service_workers="block")
                context.route("**/*",lambda route: route.continue_() if allowed(route.request.url) and route.request.method in {"GET","HEAD"} else route.abort())
                page=context.new_page()
                errors=[]
                page.on("pageerror",lambda error: errors.append(str(error)))
                try:
                    response=page.goto(url,wait_until="load",timeout=45000)
                    assert response and response.ok and allowed(page.url), "Page unavailable or outside permitted domain"
                    page.locator("body").wait_for()
                    page.evaluate(axe)
                    audit=page.evaluate("async () => await axe.run(document)")
                    measures=page.evaluate("""() => ({
                        title:document.title, h1:document.querySelectorAll('h1').length,
                        horizontalOverflow:document.documentElement.scrollWidth > innerWidth + 1
                    })""")
                    page.screenshot(path=str(out/f"public-{w}.png"),full_page=True)
                    results.append({"width":w,"status":"MEASURED","page":measures,"axe":[{"id":v["id"],"impact":v["impact"],"nodes":len(v["nodes"])} for v in audit["violations"]],"pageErrors":errors})
                finally:
                    context.close()
        finally:
            browser.close()
            (out/"results.json").write_text(json.dumps({"scope":"read-only public page, third-party network blocked; not production approval, checkout validation, or full accessibility/performance certification","viewports":results},indent=2))
    if len(results)!=3 or any(r["page"]["horizontalOverflow"] or r["pageErrors"] for r in results):
        raise SystemExit(1)

if __name__=="__main__":
    main()
