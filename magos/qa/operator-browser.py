"""Read-only real operator shell smoke test; mock only auth responses, never live records."""
import json
import os
import subprocess
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
RUNTIME = Path(os.environ.get("MAGOS_QA_RUNTIME", ROOT / "runtime")).resolve()
AXE = Path(__file__).resolve().parent / "node_modules/axe-core/axe.min.js"
OUTPUT = Path(sys.argv[1] if len(sys.argv) > 1 else "operator-browser-evidence")
OUTPUT.mkdir(parents=True, exist_ok=True)
HTML = subprocess.check_output(["node", "-e", "process.stdout.write(require('./operator-page').operatorPage())"], cwd=RUNTIME)
ASSETS = {"/operator": ("text/html", HTML),
          "/operator.css": ("text/css", (RUNTIME / "operator.css").read_bytes()),
          "/operator.js": ("application/javascript", (RUNTIME / "operator.js").read_bytes())}

if AXE.exists():
    ASSETS["/qa-axe.js"] = ("application/javascript", AXE.read_bytes())

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        key = self.path.split("?", 1)[0]
        if key in ASSETS:
            mime, body = ASSETS[key]
            code = 200
        elif key == "/operator/auth/status":
            mime, body, code = "application/json", b'{"configured":false}', 200
        elif key == "/v1/operator/dashboard":
            mime, body, code = "application/json", b'{"error":"UNAUTHORIZED"}', 401
        else:
            mime, body, code = "text/plain", b"Not found", 404
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Security-Policy", "default-src 'none'; style-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
        self.end_headers()
        self.wfile.write(body)

def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    url = f"http://127.0.0.1:{server.server_port}/operator"
    evidence = []
    accessibility = []
    try:
        with sync_playwright() as pw:
            engine = os.environ.get('MAGOS_QA_ENGINE','chromium')
            if engine not in {'chromium','firefox','webkit'}:
                raise ValueError('Unsupported browser engine')
            browser = getattr(pw,engine).launch()
            try:
                for width, height in [(390, 844), (768, 1024), (1440, 900)]:
                    context = browser.new_context(viewport={"width": width, "height": height}, reduced_motion="reduce")
                    context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url.rsplit("/", 1)[0]+"/") else route.abort())
                    page = context.new_page()
                    errors = []
                    page.on("pageerror", lambda err: errors.append(str(err)))
                    try:
                        response = page.goto(url, wait_until="networkidle")
                        assert response and response.ok
                        expect(page.get_by_role("heading", name="MAGOS / Myriad Green")).to_be_visible()
                        token = page.get_by_label("Dashboard access token")
                        expect(token).to_have_attribute("type", "password")
                        expect(page.locator("#connection")).to_have_text("Locked")
                        page.keyboard.press("Tab")
                        expect(page.locator(".skip")).to_be_focused()
                        page.get_by_role("button", name="Load live operations").click()
                        expect(token).to_be_focused()
                        expect(page.locator("#message")).to_contain_text("Enter the dashboard access token")
                        token.fill("synthetic-rejected-token")
                        page.get_by_role("button", name="Load live operations").click()
                        expect(page.locator("#message")).to_contain_text("Access expired or rejected")
                        expect(page.locator("#connection")).to_have_text("Locked")
                        expect(token).to_have_value("")
                        assert page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
                        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "Horizontal document overflow"
                        assert not errors, errors
                        if not AXE.exists():
                            raise RuntimeError("axe-core not installed; run npm ci in magos/qa")
                        page.add_script_tag(url=url.rsplit("/",1)[0]+"/qa-axe.js")
                        result = page.evaluate("async () => await axe.run(document)")
                        accessibility.append({"width": width, "violations": [
                            {"id": v["id"], "impact": v["impact"], "nodes": len(v["nodes"])}
                            for v in result["violations"]]})
                        evidence.append({"width": width, "height": height, "status": "PASS", "engine": engine,
                            "css_support": page.evaluate("""() => ({has:CSS.supports(\'selector(:has(*))\'),container:CSS.supports(\'container-type:inline-size\'),nesting:CSS.supports(\'selector(&)\'),scroll:CSS.supports(\'animation-timeline:scroll()\'),viewTransition:typeof document.startViewTransition===\'function\'})""")})
                    finally:
                        page.screenshot(path=str(OUTPUT / f"operator-{width}.png"), full_page=True)
                        context.close()
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()
        (OUTPUT / "results.json").write_text(json.dumps({"scope": "offline operator shell; synthetic unauthorized response; no live integration or visual approval", "viewports": evidence, "accessibility": accessibility}, indent=2))

if __name__ == "__main__":
    if os.environ.get("MAGOS_QA_LIGHTHOUSE") == "1":
        server = ThreadingHTTPServer(("127.0.0.1",0), Handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            with sync_playwright() as pw:
                chrome = pw.chromium.executable_path
            env = dict(os.environ, CHROME_PATH=chrome)
            subprocess.run([str(ROOT / "qa/node_modules/.bin/lighthouse"),
                f"http://127.0.0.1:{server.server_port}/operator",
                "--only-categories=performance,accessibility", "--output=json",
                f"--output-path={OUTPUT.resolve() / 'lighthouse.json'}",
                "--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage",
                "--quiet"], env=env, check=True, timeout=180)
            report = json.loads((OUTPUT / "lighthouse.json").read_text())
            if report.get("runtimeError") or any(report["categories"][k]["score"] is None for k in ["performance","accessibility"]):
                raise RuntimeError("Lighthouse did not produce valid scores")
        finally:
            server.shutdown()
            server.server_close()
    else:
        main()
