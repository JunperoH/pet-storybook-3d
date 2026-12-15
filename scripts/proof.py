"""Optional offline visual checks. Requires Playwright Python and an installed Chromium browser."""
import argparse
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright

cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('page',type=Path)
cli.add_argument('--out',type=Path,required=True)
cli.add_argument('--channel',help='msedge or chrome. Omit for Playwright Chromium.')
cli.add_argument('--cpu',action='store_true')
args=cli.parse_args()
args.out.mkdir(parents=True,exist_ok=False)
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,channel=args.channel,args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(offline=True,viewport={'width':1400,'height':895},accept_downloads=True)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:300]) if m.type=='error' else None)
    page.on('request',lambda r:errors.append('External request') if r.url.startswith(('http:','https:')) else None)
    if args.cpu:
        page.add_init_script("""const orig=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(t,...rest){return t==='webgl2'?null:orig.call(this,t,...rest)}""")
    def pause():
        page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
    def capture(name):
        pause()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        page.screenshot(path=args.out/(name+'.png'),full_page=True)
    try:
        page.goto(args.page.resolve().as_uri()+'?capture',timeout=30000)
        page.wait_for_function("document.querySelector('#model').dataset.ready && document.querySelector('#sheet').naturalWidth>0",timeout=12000)
        print(page.title(),page.locator('#model').get_attribute('data-mode'),flush=True)
        capture('front')
        page.click('#framing [data-v=face]')
        capture('portrait')
        page.click('#style [data-v=clay]')
        capture('clay')
        page.click('#style [data-v=print]')
        page.click('#reset')
        page.set_viewport_size({'width':375,'height':812})
        capture('mobile')
        page.click('#layout [data-v=single]')
        page.click('#angle [data-v="90"]')
        with page.expect_download() as download:
            page.click('#save')
        assert download.value.path().read_bytes()[:4]==bytes([137,80,78,71])
        samples={}
        for angle in [0,22,44,64,82,110,135,180,-135,-82,-44,-20,360]:
            data=page.evaluate("a=>window.samplePet(a,540,612)",angle)
            samples[angle]=data
            (args.out/f'view-{angle}.png').write_bytes(base64.b64decode(data.split(',')[1]))
        assert samples[0]==samples[360] and len(set(samples.values()))>=11, 'Turn or seam failed'
    finally:
        browser.close()
        for error in errors[:6]:print(error[:350])
    assert not errors
print("Offline page, controls, PNG and full turn OK. Inspect the rendered frames visually.")
