"""Run against the locally served repository using Playwright for Python."""
import os
from playwright.sync_api import sync_playwright, expect

URL = "http://127.0.0.1:8181/"
errors = []

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'),
                                 args=['--enable-unsafe-swiftshader'])

    def page(width, height, **kwargs):
        tab = browser.new_page(viewport=dict(width=width, height=height), **kwargs)
        tab.on('pageerror', lambda error: errors.append(str(error)))
        tab.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
        tab.set_default_timeout(4000)
        return tab

    for width,height in [(320,640),(360,800),(390,844),(768,1024),(820,690),(1366,768),(1440,900)]:
        tab = page(width,height,has_touch=width<800,device_scale_factor=2 if width<500 else 1)
        tab.goto(URL)
        tab.evaluate('document.fonts.ready')
        assert tab.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        if width <= 760:
            assert '720.webp' in tab.locator('#plate').evaluate('img => img.currentSrc')
            tab.locator('.stage').tap()
            assert tab.locator('.loupe').evaluate('el => el.getAnimations().length')
        for name in ['Echo','Bloom','Imago']:
            tab.get_by_label('Next artwork').click()
            expect(tab.locator('.figure span')).to_contain_text(name,ignore_case=True)
            tab.locator('#plate').evaluate('img => img.decode()')
        tab.get_by_label('Previous artwork').click()
        expect(tab.locator('.figure span')).to_contain_text('bloom')
        tab.locator('#motion').click()
        tab.locator('.cta').click()
        expect(tab.locator('#bars i')).to_have_count(32)
        tab.locator('select').select_option('world.css')
        expect(tab.locator('#listen')).to_be_enabled()
        tab.locator('#listen').click()
        expect(tab.locator('#listen')).to_contain_text('Stop')
        tab.locator('#listen').click()
        expect(tab.locator('#listen')).to_contain_text('Play')
        tab.locator('summary').first.focus()
        tab.keyboard.press('Enter')
        expect(tab.locator('#project-1 p')).to_be_visible()
        assert tab.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        tab.close()
        print('Passed',width,height)

    tab = page(390,844,has_touch=True,is_mobile=True)
    tab.goto(URL)
    tab.wait_for_function("document.querySelector('#plate').getAnimations().length > 0")
    orbit = tab.locator('.orbit')
    start = orbit.evaluate('el => getComputedStyle(el).transform')
    tab.wait_for_timeout(180)
    assert orbit.evaluate('el => getComputedStyle(el).transform') != start
    tab.locator('#motion').tap()
    assert tab.evaluate('document.getAnimations().length === 0')
    tab.locator('#motion').tap()
    tab.evaluate("document.querySelector('#work').scrollIntoView({behavior:'instant'})")
    tab.wait_for_function("document.querySelector('#work .rule').getAnimations().length > 0")
    tab.emulate_media(reduced_motion='reduce')
    tab.wait_for_function('document.getAnimations().length === 0')
    tab.reload()
    assert tab.evaluate('document.getAnimations().length === 0')
    tab.close()
    print('Passed touch entrance, pause, scroll reveal and reduced motion')

    for allow in [False,True]:
        tab = page(1366,768)
        # Permit the software rasterizer only in this test, or force context denial.
        tab.add_init_script("""
            Object.defineProperty(navigator,'deviceMemory',{value:8})
            Object.defineProperty(navigator,'hardwareConcurrency',{value:8})
            const get = HTMLCanvasElement.prototype.getContext
            HTMLCanvasElement.prototype.getContext = function(type, options) {
              return """ + ('get.call(this,type,{...options,failIfMajorPerformanceCaveat:false})' if allow else 'null') + '}')
        tab.goto(URL)
        tab.mouse.move(905,370)
        if allow:
            expect(tab.locator('canvas')).to_be_visible()
            expect(tab.locator('canvas')).to_be_hidden()
        else:
            tab.wait_for_timeout(200)
            tab.mouse.click(910,370)
            assert tab.locator('.loupe').evaluate('el => el.getAnimations().length')
        tab.emulate_media(reduced_motion='reduce')
        expect(tab.locator('#motion')).to_be_hidden()
        tab.get_by_label('Next artwork').click()
        assert tab.evaluate('document.getAnimations().length === 0')
        tab.goto(URL+'#project-3')
        expect(tab.locator('#project-3 p')).to_be_visible()
        tab.close()

    tab = page(360,800,java_script_enabled=False)
    tab.goto(URL)
    expect(tab.locator('h1')).to_be_visible()
    tab.locator('#project-2 summary').click()
    expect(tab.locator('#project-2 p')).to_be_visible()
    expect(tab.locator('.switch')).to_be_hidden()
    assert not errors,errors
    print('Passed graphics, fallback, reduced motion, deep links and static HTML')
    browser.close()
