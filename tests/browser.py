"""Run against the repository served at localhost on port 8181."""
import os
from playwright.sync_api import sync_playwright, expect
URL = os.getenv('TEST_URL','http://127.0.0.1:8181/')
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    def page(w,h,**kwargs):
        t=browser.new_page(viewport=dict(width=w,height=h),has_touch=w<800,is_mobile=w<800,**kwargs)
        t.on('pageerror',lambda e:errors.append(str(e)))
        t.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        t.set_default_timeout(8000)
        return t
    def fits(t):
        t.evaluate('document.fonts.ready')
        assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),t.url
    for w,h in [(320,568),(360,740),(390,844),(768,1024),(1366,768),(1440,900)]:
        t=page(w,h,reduced_motion='reduce')
        t.goto(URL)
        t.wait_for_selector('.model.live')
        assert t.evaluate('!sketch.isLooping()')
        fits(t)
        for i in range(7):
            t.evaluate('i=>travel(i)',i)
            t.wait_for_function('i=>active===i',arg=i)
            assert t.evaluate('scenes[active].getBoundingClientRect().right<=innerWidth')
            assert t.evaluate("""()=>{const b=scenes[active].querySelector('a').getBoundingClientRect();return b.bottom<=document.querySelector('.console').getBoundingClientRect().top+2}"""),(w,i)
        t.goto(URL+'work/')
        fits(t)
        expect(t.locator('.project')).to_have_count(6)
        t.close()
        print('Layout and scenes passed',w)
    t=page(390,844)
    t.goto(URL)
    t.wait_for_selector('.model.live')
    t.wait_for_function('state.t>.3')
    assert t.evaluate("typeof render==='function'")
    t.locator('#explode').tap()
    t.wait_for_function('state.spread>.45')
    t.locator('#motion').tap()
    assert t.evaluate('!sketch.isLooping()')
    t.locator('#motion').tap()
    t.locator('#next').tap()
    t.wait_for_function('active===1 && pos>.99')
    t.keyboard.press('ArrowLeft')
    t.wait_for_function('active===0 && pos<.01')
    t.evaluate('scrollTo(0,interval()*2.5)')
    t.wait_for_timeout(1500)
    assert t.evaluate('Number(getComputedStyle(scenes[active]).opacity)>.95')
    t.close()
    t=page(360,800)
    t.add_init_script("""const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){return type.includes('webgl')?null:get.call(this,type,...args)}""")
    t.goto(URL)
    t.wait_for_selector('.model.live')
    t.wait_for_function('!render && state.t>.25')
    t.emulate_media(reduced_motion='reduce')
    t.wait_for_function('paused && !sketch.isLooping()')
    for path in ['about','writing','work/ceylonicus','work/inman','work/executable-animator','work/mathematishia','work/tools','work/saturday']:
        t.goto(URL+path+'/')
        fits(t)
        if path.endswith('ceylonicus'):
            t.locator('#language').click()
            expect(t.locator('pre')).to_contain_text('write(x)')
        if path.endswith('mathematishia'):
            t.locator('input').press('ArrowRight')
            expect(t.locator('#try strong')).to_have_text('Result = 3')
        if path.endswith('animator'):
            expect(t.locator('#bars i')).to_have_count(32)
            t.locator('#listen').click()
            expect(t.locator('#listen')).to_contain_text('Stop')
            t.locator('#listen').click()
    t.close()
    t=page(390,844,java_script_enabled=False)
    t.goto(URL)
    expect(t.locator('h1')).to_be_visible()
    t.locator('.intro .pill').click()
    expect(t.locator('#work')).to_be_in_viewport()
    assert not errors,errors
    print('Motion, fallback, project demos and static links passed')
    browser.close()
