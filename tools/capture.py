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
            if server.poll() is not None: raise RuntimeError('截图服务器未启动，请检查端口 18172')
            try:
                with urllib.request.urlopen(base,timeout=1) as response:
                    if response.status==200: break
            except OSError: time.sleep(.1)
        else: raise RuntimeError('本机页面未就绪')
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
        for quality in [91, 86, 80, 75]:
            image = page.screenshot(type='jpeg', quality=quality)
            if len(image)<=262144: break
        assert len(image)<=262144
        (root/'screenshots'/shot['name']).write_bytes(image)
        print(shot['name'],len(image),flush=True)
    page.goto(base)
    page.get_by_role('button',name='扬帆起航').click()
    page.keyboard.press('s'); page.wait_for_function("document.querySelector('#bearing').textContent.includes('半帆')")
    page.keyboard.press('Space'); page.wait_for_function("document.querySelector('#reload').textContent.endsWith('%')")
    page.keyboard.press('q'); page.wait_for_function("document.querySelector('#mass').textContent.startsWith('13')")
    page.keyboard.press('Tab');page.keyboard.press('m');page.wait_for_function("document.querySelector('#sound').textContent.includes('静音')")
    assert not problems,problems
    print('起航、降帆、齐射、抛货、静音与外联检查通过')
    browser.close()

# 两次执行正式入口，比较全部文件的相对路径和内容摘要。
output = root/'out'
def build_tree():
    subprocess.run(['node','main.ts'],cwd=root,env={**os.environ,'MAKEFUN_OUTPUT_DIR':str(output)},check=True)
    return {file.relative_to(output).as_posix():hashlib.sha256(file.read_bytes()).digest() for file in output.rglob('*') if file.is_file()}
first_tree=build_tree()
second_tree=build_tree()
if first_tree!=second_tree: raise RuntimeError('两次构建结果不一致')
print('实拍、档案与双构建校验通过：out/')
