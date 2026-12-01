import json, os, pathlib, hashlib, subprocess, time, urllib.request
from contextlib import ExitStack
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

# 开发用截图工具，不进入离线游戏或比赛构建包。
root = pathlib.Path(__file__).resolve().parents[1]
base = os.getenv('GAME_ORIGIN', 'http://127.0.0.1:18172')
with ExitStack() as stack:
    if not os.getenv('GAME_ORIGIN'):
        server = subprocess.Popen(['node','serve.ts','--port','18172'],cwd=root)
        stack.callback(lambda: (server.terminate(),server.wait()))
        for attempt in range(60):
            if server.poll() is not None: raise RuntimeError('Capture server failed; check port 18172')
            try:
                with urllib.request.urlopen(base,timeout=1) as response:
                    if response.status==200: break
            except OSError: time.sleep(.1)
        else: raise RuntimeError('Local server not ready')
    automation = stack.enter_context(sync_playwright())
    browser = automation.chromium.launch(channel='chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-background-networking'])
    page = browser.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
    problems = []
    page.on('pageerror', lambda error: problems.append(str(error)))
    page.on('console', lambda message: problems.append(message.text) if message.type == 'error' else None)
    page.on('request', lambda request: problems.append(request.url) if urlsplit(request.url).netloc not in ['',urlsplit(base).netloc] else None)
    (root/'screenshots').mkdir(exist_ok=True)
    for shot in json.loads((root/'shots.json').read_text('utf-8')):
        page.goto(base+'/'+shot['query'])
        page.wait_for_function('window.__GAME_READY__ === true',timeout=30000)
        page.evaluate('document.fonts.ready')
        if shot['name']=='3-chart.jpg':
            chart=page.locator('.map').bounding_box()
            shop=page.locator('.docked .card').bounding_box()
            assert shop['y']+shop['height']+5 <= 680, 'Exchange extends below the viewport'
            assert shop['y']-chart['y']-chart['height'] >= 40, 'Less than 40 px between chart and exchange'
            assert page.locator('.card').evaluate('(card)=>card.scrollHeight<=card.clientHeight'), 'Exchange content clipped'
            print('Chart clearance (px):',round(shop['y']-chart['y']-chart['height'],1))
        for quality in [91, 86, 80, 75]:
            image = page.screenshot(type='jpeg', quality=quality)
            if len(image)<=262144: break
        assert len(image)<=262144
        (root/'screenshots'/shot['name']).write_bytes(image)
        print(shot['name'],len(image),flush=True)
    page.goto(base)
    page.get_by_role('button',name='Set Sail').click()
    page.keyboard.press('f');page.wait_for_function("document.querySelector('#ammo').textContent.includes('Chain Shot · Demast')")
    page.keyboard.press('e');page.locator('[data-do="accept"][data-item="0"]').click()
    assert 'Express Cargo' in page.locator('#contract').inner_text()
    for item,name in [(1,'Pirate Bounty'),(2,'Wreck Salvage')]:
        page.locator(f'[data-do="accept"][data-item="{item}"]').click()
        assert name in page.locator('#contract').inner_text()
    page.locator('[data-do="upgrade"][data-item="0"]').click()
    assert page.locator('#mass').inner_text()=='16 / 52' and page.locator('#gold').inner_text()=='122'
    page.locator('[data-do="leave"]').click()
    page.keyboard.press('s'); page.wait_for_function("document.querySelector('#bearing').textContent.includes('Half Sail')")
    page.keyboard.press('Space'); page.wait_for_function("document.querySelector('#reload').textContent.endsWith('%')")
    page.keyboard.press('q'); page.wait_for_function("document.querySelector('#mass').textContent.startsWith('13')")
    page.keyboard.press('Tab');page.keyboard.press('m');page.wait_for_function("document.querySelector('#sound').textContent.includes('Muted')")
    assert not problems,problems
    print('Passed: sailing, shot selection, charters, hold refit, broadside and offline requests')
    browser.close()

# 两次执行正式入口，比较全部文件的相对路径和内容摘要。
output = root/'out'
def build_tree():
    subprocess.run(['node','main.ts'],cwd=root,env={**os.environ,'MAKEFUN_OUTPUT_DIR':str(output)},check=True)
    return {file.relative_to(output).as_posix():hashlib.sha256(file.read_bytes()).digest() for file in output.rglob('*') if file.is_file()}
first_tree=build_tree()
second_tree=build_tree()
if first_tree!=second_tree: raise RuntimeError('Builds differ')
print('Captures and reproducible build verified: out/')
