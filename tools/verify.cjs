/* Run with a local Playwright installation. Outputs screenshots to the OS temp directory. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const engine = process.env.BROWSER_ENGINE || 'chromium';
assert.ok(['chromium', 'webkit'].includes(engine), 'BROWSER_ENGINE must be chromium or webkit');
const url = 'http://127.0.0.1:4173' + (process.env.PAGE_PATH || '/');
const output = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-validation-'));
const channel = process.platform === 'win32' ? 'msedge' : undefined;

async function instrument(page) {
    await page.addInitScript(() => {
        window.__frames = 0;
        window.__renders = 0;
        const raf = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = callback => raf(time => { window.__frames++; callback(time); });
        const getContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (...args) {
            const context = getContext.apply(this, args);
            if (args[0] === 'webgl2' && context) {
                window.__context = context;
                if (!context.__tracked) {
                    context.__tracked = true;
                    const clear = context.clear.bind(context);
                    context.clear = (...values) => { window.__renders++; return clear(...values); };
                }
            }
            return context;
        };
    });
}

(async () => {
    const browser = await (engine === 'webkit' ? webkit : chromium).launch({
        ...(engine === 'chromium' ? { channel } : {}), headless: true
    });
    console.log('Browser engine:', engine);
    const errors = [], badRequests = [], externalRequests = [];
    const watch = page => {
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
        page.on('response', response => { if (response.status() >= 400) badRequests.push(response.url()); });
        page.on('request', request => { if (!request.url().startsWith(new URL(url).origin + '/')) externalRequests.push(request.url()); });
    };
    try {
        const page = await browser.newPage();
        watch(page);
        await instrument(page);
        for (const width of [320, 375, 390, 650, 768, 850, 980, 1024, 1200, 1280, 1440, 1920]) {
            await page.setViewportSize({ width, height: 900 });
            await page.goto(url);
            await page.waitForFunction(() => document.documentElement.classList.contains('js'));
            await page.evaluate(() => document.fonts.ready);
            for (const image of await page.locator('.projeto-preview img').all()) {
                await image.scrollIntoViewIfNeeded(); await image.evaluate(element => element.decode());
            }
            const result = await page.evaluate(() => ({
                overflow: document.documentElement.scrollWidth > innerWidth,
                clipped: [...document.querySelectorAll('h2,h3,h4,.stack-panel,.servico-card,.projeto-conteudo,.curriculo-box,.skills span')].filter(element => element.scrollWidth > element.clientWidth + 2).map(element => element.className || element.tagName),
                anchors: [...document.querySelectorAll('a[href^="#"]')].filter(element => element.hash && !document.getElementById(element.hash.slice(1))).map(element => element.hash),
                images: [...document.querySelectorAll('img')].filter(element => !element.naturalWidth).length
            }));
            assert.deepEqual(result, { overflow: false, clipped: [], anchors: [], images: 0 }, `Layout at ${width}`);
            if (width <= 1200) {
                await page.locator('#menu-btn').click();
                await page.keyboard.press('Escape');
                assert.equal(await page.locator('#menu').isVisible(), false);
                await page.locator('#menu-btn').click();
                await page.locator('#menu a[href="#tecnologias"]').click();
                assert.equal(await page.locator('#menu').isVisible(), false);
                if (width === 390) {
                    await page.locator('#menu-btn').click();
                    await page.locator('#menu a').last().focus();
                    await page.keyboard.press('Tab');
                    assert.equal(await page.locator('#menu').isVisible(), false, 'Tab closes the menu when focus leaves');
                    await page.locator('#menu-btn').click();
                    await page.mouse.click(5, 300);
                    assert.equal(await page.locator('#menu').isVisible(), false, 'Outside click closes the menu');
                }
            }
            console.log('Layout/anchors/menu:', width, 'PASS');
        }

        await page.setViewportSize({ width: 1440, height: 1000 });
        await page.goto(url);
        await page.waitForSelector('#hero-scene[data-scene="ready"] canvas');
        await page.waitForTimeout(1000);
        const dimensions = await page.locator('canvas').evaluate(canvas => ({ width: canvas.width, cssWidth: canvas.clientWidth }));
        assert.ok(dimensions.width <= dimensions.cssWidth * 1.5 + 1, 'DPR capped');
        await page.screenshot({ path: path.join(output, 'desktop-hero.png') });
        const framesBefore = await page.evaluate(() => window.__frames);
        const rendersBefore = await page.evaluate(() => window.__renders);
        await page.waitForTimeout(1000);
        const activeFrames = await page.evaluate(before => window.__frames - before, framesBefore);
        assert.ok(activeFrames > 0, 'Scene must animate');
        console.log('Active rAF callbacks in 1s:', activeFrames);
        const renders = await page.evaluate(before => window.__renders - before, rendersBefore);
        assert.ok(renders > 0 && renders <= 65, 'Scene draws without exceeding the configured cap');
        console.log('Actual WebGL draws in 1s:', renders);

        await page.evaluate(() => {
            window.__hidden = true;
            Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__hidden });
            document.dispatchEvent(new Event('visibilitychange'));
        });
        const hiddenBefore = await page.evaluate(() => window.__frames);
        await page.waitForTimeout(350);
        assert.equal(await page.evaluate(() => window.__frames), hiddenBefore, 'Hidden page must stop');
        await page.evaluate(() => { window.__hidden = false; document.dispatchEvent(new Event('visibilitychange')); });

        await page.locator('#motion-toggle').click();
        assert.equal(await page.locator('canvas').count(), 0);
        await page.reload();
        assert.equal(await page.locator('html').evaluate(element => element.classList.contains('motion-off')), true, 'Pause persists');
        await page.locator('#motion-toggle').click();
        await page.waitForSelector('#hero-scene[data-scene="ready"] canvas');

        await page.locator('#projeto-vertice').scrollIntoViewIfNeeded();
        await page.waitForTimeout(900);
        const card = page.locator('#projeto-vertice');
        const box = await card.boundingBox();
        await page.mouse.move(box.x + box.width * .7, Math.max(120, box.y + box.height * .35));
        await page.waitForTimeout(500);
        assert.equal(await card.evaluate(element => element.classList.contains('tilt-active')), true);
        assert.notEqual(await card.evaluate(element => element.style.getPropertyValue('--tilt-y')), '0deg');
        await page.mouse.move(5, 120);
        await page.waitForTimeout(900);
        const offscreenRenders = await page.evaluate(() => window.__renders);
        let idle = false;
        // Em renderizacao lenta, a interpolacao pode precisar de mais tempo para acomodar.
        for (let attempt = 0; attempt < 12; attempt++) {
            const idleBefore = await page.evaluate(() => window.__frames);
            await page.waitForTimeout(500);
            if (await page.evaluate(before => window.__frames - before, idleBefore) <= 1) { idle = true; break; }
        }
        assert.ok(idle, 'Offscreen scene and settled pointer must sleep within 6 seconds');
        assert.equal(await page.evaluate(() => window.__renders), offscreenRenders, 'Offscreen scene must not draw while the pointer settles');
        // Vídeo de demonstração: toca sozinho uma vez no desktop, pausa no botão, na pausa geral e fora da tela.
        const videoState = () => page.evaluate(() => { const v = document.querySelector('#projeto-vertice video'); return v ? { paused: v.paused, time: v.currentTime } : null; });
        await page.locator('#projeto-vertice .projeto-preview').evaluate(element => element.scrollIntoView({ behavior: 'instant', block: 'center' }));
        await page.waitForFunction(() => { const v = document.querySelector('#projeto-vertice video'); return v && !v.paused && v.currentTime > 0; }, null, { timeout: 10000 });
        assert.equal(await page.locator('#projeto-vertice video').evaluate(v => v.loop), false, 'Demo video plays once, without loop');
        await page.locator('#projeto-vertice .demo-toggle').click();
        assert.equal((await videoState()).paused, true, 'Video button pauses the demo');
        await page.locator('#projeto-vertice .demo-toggle').click();
        await page.waitForFunction(() => !document.querySelector('#projeto-vertice video').paused);
        await page.locator('#motion-toggle').evaluate(button => button.click());
        assert.equal((await videoState()).paused, true, 'Pause animations also pauses the demo video');
        await page.locator('#motion-toggle').evaluate(button => button.click());
        assert.equal(await page.locator('#projeto-vertice .demo-legenda').isVisible(), true, 'Demo data caption is visible');
        assert.equal(await page.locator('#projeto-vertice .demo-passos li').count(), 4, 'Video steps are listed');
        await page.locator('#projeto-vitrine .projeto-preview').evaluate(element => element.scrollIntoView({ behavior: 'instant', block: 'center' }));
        await page.waitForFunction(() => { const v = document.querySelector('#projeto-vitrine video'); return v && !v.paused && v.currentTime > 0; }, null, { timeout: 10000 });
        const vitrineSource = await page.locator('#projeto-vitrine video').evaluate(v => ({ src: v.currentSrc, av1: Boolean(v.canPlayType('video/webm; codecs="av01.0.04M.08"')) }));
        assert.ok(vitrineSource.src.endsWith(vitrineSource.av1 ? '.webm' : '.mp4'), 'Vitrine uses WebM only where AV1 decodes');
        console.log(`Demo video: autoplay once / button / global pause / caption / steps / ${vitrineSource.av1 ? 'WebM' : 'MP4'} source: PASS`);
        await page.locator('#tecnologias').evaluate(element => element.scrollIntoView({ behavior: 'instant', block: 'start' }));
        await page.waitForTimeout(900);
        await page.screenshot({ path: path.join(output, 'desktop-technologies.png') });
        assert.equal((await videoState()).paused, true, 'Offscreen demo video pauses');

        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.waitForTimeout(150);
        assert.equal(await page.locator('canvas').count(), 0, 'Reduced motion releases WebGL');
        assert.equal(await page.locator('.reveal-pending').count(), 0, 'Reduced motion reveals all content');
        await page.locator('#voltar-topo').click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'conteudo', 'Back to top restores content focus');
        assert.equal(await page.evaluate(() => scrollY), 0, 'Back to top reaches the start');
        await page.reload();
        await page.waitForTimeout(350);
        assert.equal(await page.locator('canvas').count(), 0);
        await page.locator('#projeto-vertice .projeto-preview').evaluate(element => element.scrollIntoView({ behavior: 'instant', block: 'center' }));
        await page.waitForTimeout(700);
        assert.equal(await page.locator('video').count(), 0, 'Reduced motion does not autoplay or download the video');
        await page.evaluate(() => window.scrollTo(0, 0));
        assert.equal(await page.locator('#motion-toggle').isDisabled(), true);
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.locator('#inicio').scrollIntoViewIfNeeded();
        await page.waitForSelector('#hero-scene[data-scene="ready"] canvas');
        await page.evaluate(() => window.__context.getExtension('WEBGL_lose_context').loseContext());
        await page.waitForSelector('#hero-scene[data-scene="fallback"]');
        assert.equal(await page.locator('canvas').count(), 0, 'Context loss uses CSS');
        console.log('Desktop / pause / visibility / tilt / reduced-motion / context loss: PASS');

        const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
        watch(mobile);
        await mobile.goto(url);
        await mobile.waitForTimeout(500);
        assert.equal(await mobile.locator('canvas').count(), 0);
        assert.equal(await mobile.evaluate(() => performance.getEntriesByType('resource').some(entry => entry.name.includes('/vendor/three/'))), false, 'Mobile skips Three download');
        await mobile.screenshot({ path: path.join(output, 'mobile-hero.png'), fullPage: false });
        for (const control of ['.motion-toggle', '.lang-switch a:first-child', '.hero-checks a >> nth=0']) {
            assert.ok((await mobile.locator(control).boundingBox()).height >= 44, 'Touch controls have room for a finger');
        }
        await mobile.locator('#projeto-vertice .projeto-preview').evaluate(element => element.scrollIntoView({ behavior: 'instant', block: 'center' }));
        await mobile.waitForTimeout(700);
        assert.equal(await mobile.locator('video').count(), 0, 'Mobile shows the still image without autoplay');
        assert.equal(await mobile.evaluate(() => performance.getEntriesByType('resource').some(entry => /\.(mp4|webm)$/.test(entry.name))), false, 'Mobile skips the video download');
        assert.ok((await mobile.locator('#projeto-vertice .demo-toggle').boundingBox()).height >= 44, 'Video button has room for a finger');
        await mobile.locator('#projeto-vertice .demo-toggle').tap();
        await mobile.waitForFunction(() => { const v = document.querySelector('#projeto-vertice video'); return v && !v.paused; }, null, { timeout: 10000 });
        await mobile.evaluate(() => window.scrollTo(0, 0));
        await mobile.locator('#menu-btn').tap();
        await mobile.locator('#menu a[href="#tecnologias"]').tap();
        assert.equal(await mobile.locator('#menu').isVisible(), false, 'Touch selection closes the menu');
        await mobile.locator('.stack-database').scrollIntoViewIfNeeded();
        await mobile.waitForTimeout(700);
        await mobile.screenshot({ path: path.join(output, 'mobile-studies.png') });
        const tablet = await browser.newPage({ viewport: { width: 820, height: 1180 }, hasTouch: true, deviceScaleFactor: 2 });
        watch(tablet);
        await tablet.goto(url);
        await tablet.locator('.hero-visual').scrollIntoViewIfNeeded();
        await tablet.waitForSelector('#hero-scene[data-quality="economy"] canvas');
        assert.ok(await tablet.locator('canvas').evaluate(canvas => canvas.width <= canvas.clientWidth + 1));
        // Tablet de toque (>= 768 px) toca o vídeo sozinho; celular deitado não.
        const touchTablet = await browser.newPage({ viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
        watch(touchTablet);
        await touchTablet.goto(url);
        await touchTablet.locator('#projeto-vertice .projeto-preview').evaluate(element => element.scrollIntoView({ behavior: 'instant', block: 'center' }));
        await touchTablet.waitForFunction(() => { const v = document.querySelector('#projeto-vertice video'); return v && !v.paused; }, null, { timeout: 10000 });
        const landscape = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
        watch(landscape);
        await landscape.goto(url);
        await landscape.locator('#projeto-vertice .projeto-preview').evaluate(element => element.scrollIntoView({ behavior: 'instant', block: 'center' }));
        await landscape.waitForTimeout(800);
        assert.equal(await landscape.locator('video').count(), 0, 'Landscape phone does not autoplay the video');
        console.log('Touch mobile: no WebGL download; tablet: economy DPR 1; touch tablet autoplays video, landscape phone does not. PASS');

        // Diagrama do checkout: a lista é o conteúdo; as camadas entram uma única vez e só em tela grande.
        const flow = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        watch(flow);
        await flow.goto(url);
        const stage = flow.locator('.checkout-camadas');
        const bringIntoView = () => stage.evaluate(element => element.scrollIntoView({ behavior: 'instant', block: 'center' }));
        await flow.waitForFunction(() => document.querySelector('.checkout-camadas').classList.contains('camadas-espera'));
        assert.equal(await flow.locator('.checkout-passos li').count(), 3, 'Checkout steps are an HTML list');
        assert.equal(await stage.getAttribute('aria-hidden'), 'true', 'Layer drawing is decorative');
        await flow.emulateMedia({ media: 'print' });
        assert.deepEqual(await flow.locator('.camada').evaluateAll(items => items.map(item => getComputedStyle(item).opacity)), ['1', '1', '1'], 'Printing before seeing the diagram still shows the layers');
        await flow.emulateMedia({ media: null });
        await bringIntoView();
        await flow.waitForFunction(() => document.querySelector('.checkout-camadas').classList.contains('camadas-entra'));
        await flow.waitForFunction(() => document.querySelector('.checkout-camadas').className === 'checkout-camadas', null, { timeout: 5000 });
        await flow.evaluate(() => window.scrollTo(0, 0));
        await flow.waitForTimeout(300);
        await bringIntoView();
        await flow.waitForTimeout(400);
        assert.equal(await stage.getAttribute('class'), 'checkout-camadas', 'Layers animate only once');
        assert.deepEqual(await flow.locator('.camada').evaluateAll(items => items.map(item => getComputedStyle(item).opacity)), ['1', '1', '1']);
        await flow.reload();
        await flow.locator('#motion-toggle').evaluate(button => button.click());
        await bringIntoView();
        await flow.waitForTimeout(300);
        assert.equal(await stage.getAttribute('class'), 'checkout-camadas', 'Paused animations show the final state');
        assert.deepEqual(await flow.locator('.camada').evaluateAll(items => items.map(item => getComputedStyle(item).opacity)), ['1', '1', '1']);
        await flow.locator('#motion-toggle').evaluate(button => button.click());
        assert.equal(await stage.getAttribute('class'), 'checkout-camadas', 'Resuming does not replay a diagram already seen');
        await flow.emulateMedia({ reducedMotion: 'reduce' });
        await flow.reload();
        await bringIntoView();
        await flow.waitForTimeout(300);
        assert.equal(await stage.getAttribute('class'), 'checkout-camadas', 'Reduced motion shows the final state');
        for (const width of [320, 390]) {
            const small = await browser.newPage({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
            watch(small);
            await small.goto(url);
            await small.locator('#checkout-vitrine').evaluate(element => element.scrollIntoView({ behavior: 'instant', block: 'start' }));
            assert.equal(await small.locator('.checkout-camadas').isVisible(), false, 'Phones keep only the vertical list');
            assert.equal(await small.locator('.checkout-passos li').last().isVisible(), true);
        }
        console.log('Checkout diagram: HTML list / one-shot layers / pause / reduced motion / phones: PASS');

        const noJs = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
        watch(noJs); await noJs.goto(url);
        assert.equal(await noJs.locator('#menu a[href="#projetos"]').isVisible(), true);
        assert.equal(await noJs.locator('.motion-toggle').isVisible(), false);
        const noGl = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        watch(noGl);
        await noGl.addInitScript(() => {
            const original = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function (type, ...args) { return type === 'webgl2' ? null : original.call(this, type, ...args); };
        });
        await noGl.goto(url);
        await noGl.waitForSelector('#hero-scene[data-scene="fallback"]');
        assert.equal(await noGl.locator('canvas').count(), 0);
        assert.equal(await noGl.locator('.foto-card img').isVisible(), true);
        console.log('Without JS / without WebGL: PASS');

        const links = await page.locator('.projeto-botoes a[href^="https://github.com/"]').evaluateAll(elements => elements.map(element => element.href));
        assert.deepEqual(links, ['https://github.com/fred-rose/vertice-finance', 'https://github.com/fred-rose/vitrine-marketplace', 'https://github.com/fred-rose/iesb-biblioteca-django', 'https://github.com/fred-rose/Projeto-pratico-iesb-3', 'https://github.com/fred-rose/projeto-loja-doces']);
        await require('./verify-final.cjs')(browser, url, watch);
        assert.deepEqual(badRequests, [], 'No missing resources');
        assert.deepEqual(externalRequests, [], 'Everything loads locally');
        assert.deepEqual(errors, [], 'No console or JS errors');
        console.log('Resources / project links / console: PASS');
        console.log('Screenshots:', output);
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
