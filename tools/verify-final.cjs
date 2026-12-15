/* Casos de regressao da revisao 1.0. Chamado por verify.cjs nos dois motores. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

module.exports = async function verifyFinal(browser, url, watch) {
    const pages = [];
    async function open(options = {}, setup) {
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options });
        pages.push(page); watch(page);
        if (setup) await setup(page);
        await page.goto(url);
        await page.waitForFunction(() => !document.querySelector('[data-copy-email]').hidden);
        return page;
    }
    try {
        const page = await open({ reducedMotion: 'reduce' }, page => page.addInitScript(() => {
            Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
                async writeText(text) { if (window.__denyCopy) throw new Error('Denied'); window.__copied = text; }
            } });
        }));
        assert.equal(await page.locator('a[href^="mailto:"]').count(), 0);
        for (const button of await page.locator('[data-copy-email]').all()) {
            assert.equal(await button.evaluate(e => e.tagName), 'BUTTON');
            await button.focus(); await page.keyboard.press('Enter');
            await page.waitForFunction(() => document.querySelector('[role="status"]').textContent.match(/E-mail copiado|Email copied/));
            assert.equal(await page.evaluate(() => window.__copied), 'pato.p.rose@gmail.com');
            assert.ok(await button.evaluate(e => getComputedStyle(e).outlineStyle !== 'none'), 'Keyboard focus is visible');
            assert.equal(page.url(), new URL(url).href);
        }
        await page.evaluate(() => { window.__denyCopy = true; });
        await page.locator('[data-copy-email]').first().click();
        await page.waitForFunction(() => document.querySelector('[role="status"]').textContent.match(/^(Copie o e-mail|Copy the email):/));
        await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: undefined }); });
        await page.locator('[data-copy-email]').last().focus(); await page.keyboard.press('Space');
        assert.match(await page.locator('[role="status"]').textContent(), /Copie o e-mail:|Copy the email:/);
        assert.equal(await page.locator('[role="status"]').getAttribute('aria-atomic'), 'true');
        console.log('Email: native buttons, Enter/Space, success, denied/missing clipboard, live feedback: PASS');

        const keyboard = await open({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
        await keyboard.keyboard.press('Tab');
        const firstFocus = await keyboard.evaluate(() => document.activeElement.className);
        const linksInTabOrder = firstFocus === 'skip-link';
        if (!linksInTabOrder && browser.browserType().name() === 'webkit') {
            // Este MiniBrowser usa Tab apenas para controles. Nao alteramos o HTML para
            // contornar a preferencia do navegador; a travessia completa passa no Edge.
            assert.equal(firstFocus, 'menu-btn');
            await keyboard.locator('.skip-link').focus();
            console.log('WebKit limitation: native link Tab traversal disabled; focused-link activation tested.');
        } else assert.equal(firstFocus, 'skip-link');
        await keyboard.keyboard.press('Enter');
        assert.equal(await keyboard.evaluate(() => document.activeElement.id), 'conteudo');
        await keyboard.locator('#menu-btn').focus(); await keyboard.keyboard.press('Space');
        assert.equal(await keyboard.locator('#menu').isVisible(), true);
        if (linksInTabOrder) await keyboard.keyboard.press('Tab');
        else await keyboard.locator('#menu a').first().focus();
        assert.equal(await keyboard.evaluate(() => document.activeElement.getAttribute('href')), '#inicio');
        await keyboard.keyboard.press('Shift+Tab');
        assert.equal(await keyboard.evaluate(() => document.activeElement.id), 'menu-btn');
        await keyboard.keyboard.press('Escape');
        assert.equal(await keyboard.locator('#menu').isVisible(), false);
        await keyboard.keyboard.press('Enter');
        await keyboard.locator('#menu a[href="#projetos"]').focus(); await keyboard.keyboard.press('Enter');
        assert.equal(await keyboard.evaluate(() => document.activeElement.id), 'projetos');
        assert.equal(await keyboard.locator('#menu').isVisible(), false);
        // O botao aparece no proximo frame apos a rolagem; esperar evita leitura nula intermitente.
        await keyboard.locator('#voltar-topo').waitFor({ state: 'visible' });
        assert.equal((await keyboard.locator('#voltar-topo').boundingBox()).width, 52);
        console.log('Keyboard: skip link, Tab/Shift+Tab, Space/Enter, Escape, section focus: PASS');

        const shine = await open();
        for (const selector of ['.btn-principal', '.btn-projeto', '.contato-link']) {
            const button = shine.locator(selector).first();
            await button.scrollIntoViewIfNeeded();
            await shine.mouse.move(0, 0); await shine.waitForTimeout(800);
            const before = await button.evaluate(e => getComputedStyle(e, '::before').transform);
            await button.hover(); await shine.waitForTimeout(800);
            const after = await button.evaluate(e => ({ transform: getComputedStyle(e, '::before').transform, content: getComputedStyle(e, '::before').content, overflow: getComputedStyle(e).overflow }));
            assert.notEqual(before, after.transform, selector + ' shine moves');
            assert.equal(after.content, '""'); assert.equal(after.overflow, 'hidden');
        }
        await shine.locator('#motion-toggle').click();
        await shine.waitForFunction(() => document.documentElement.classList.contains('motion-off'));
        assert.equal(await shine.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
        assert.equal(await shine.locator('.btn-principal').first().evaluate(e => getComputedStyle(e, '::before').content), 'none');
        await shine.locator('#contato').scrollIntoViewIfNeeded(); await shine.locator('#voltar-topo').click();
        assert.equal(await shine.evaluate(() => scrollY), 0, 'Manual pause uses immediate scroll');
        console.log('Shared shine / manual pause / immediate back to top: PASS');

        const saveData = await open({}, page => page.addInitScript(() => {
            const connection = new EventTarget(); connection.saveData = true;
            Object.defineProperty(navigator, 'connection', { value: connection });
        }));
        await saveData.waitForTimeout(250);
        assert.equal(await saveData.locator('canvas').count(), 0);
        assert.equal(await saveData.evaluate(() => performance.getEntriesByType('resource').some(e => e.name.includes('/vendor/three/'))), false);
        await saveData.locator('#projeto-vertice .projeto-preview').evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await saveData.waitForTimeout(700);
        assert.equal(await saveData.locator('video').count(), 0, 'Save-Data keeps the demo video as a still image');
        assert.equal(await saveData.evaluate(() => performance.getEntriesByType('resource').some(e => /\.(mp4|webm)$/.test(e.name))), false, 'Save-Data skips the video download');
        assert.equal(await saveData.locator('.checkout-camadas').isVisible(), false, 'Save-Data keeps only the checkout list');
        await saveData.evaluate(() => window.scrollTo(0, 0)); await saveData.waitForTimeout(300);
        await saveData.evaluate(() => { navigator.connection.saveData = false; navigator.connection.dispatchEvent(new Event('change')); });
        await saveData.waitForSelector('#hero-scene[data-scene="ready"] canvas');
        await saveData.evaluate(() => { navigator.connection.saveData = true; navigator.connection.dispatchEvent(new Event('change')); });
        assert.equal(await saveData.locator('canvas').count(), 0);
        console.log('Save-Data at startup and changed at runtime: PASS');

        const script = fs.readFileSync(path.join(__dirname, '../script.js'), 'utf8');
        const missing = await open({ reducedMotion: 'reduce' }, page => page.route('**/script.js', route => route.fulfill({ contentType: 'text/javascript', body:
            'document.querySelectorAll("header,#inicio,.timeline,.cursor-light,#motion-toggle,#voltar-topo,#scroll-progress,#feedback-toast").forEach(e=>e.remove());\n' + script
        })));
        assert.equal(await missing.locator('#projetos').count(), 1);
        await missing.locator('[data-copy-email]').first().click();
        const noObservers = await open({}, page => page.addInitScript(() => { window.ResizeObserver = undefined; window.IntersectionObserver = undefined; }));
        await noObservers.waitForTimeout(250);
        assert.equal(await noObservers.locator('.reveal-pending,canvas').count(), 0);
        console.log('Optional DOM nodes / absent ResizeObserver and IntersectionObserver: PASS');

        for (const file of ['scripts/depth-effects.js', 'assets/vendor/three/three.module.min.js']) {
            const fallback = await open({}, page => page.route('**/' + file, route => route.fulfill({ contentType: 'text/javascript', body: 'throw new Error("Simulated module failure");' })));
            if (file.startsWith('scripts/')) await fallback.waitForSelector('html.visual-fallback');
            else await fallback.waitForSelector('#hero-scene[data-scene="fallback"]');
            assert.equal(await fallback.locator('canvas').count(), 0);
            assert.equal(await fallback.locator('.foto-card img').isVisible(), true);
            assert.equal(await fallback.locator('[data-copy-email]').first().isEnabled(), true);
        }
        console.log('Depth / Three import failure: content and contacts preserved: PASS');

        const lifecycle = await open();
        await lifecycle.waitForSelector('#hero-scene[data-scene="ready"] canvas');
        await lifecycle.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
        assert.equal(await lifecycle.locator('html').evaluate(e => e.classList.contains('page-hidden')), true);
        await lifecycle.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
        assert.equal(await lifecycle.locator('html').evaluate(e => e.classList.contains('page-hidden')), false);
        await lifecycle.locator('#motion-toggle').click();
        assert.equal(await lifecycle.locator('canvas').count(), 0, 'Controls survive bfcache events');
        await lifecycle.locator('#motion-toggle').click();
        await lifecycle.waitForSelector('#hero-scene[data-scene="ready"] canvas');
        await lifecycle.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false })));
        assert.equal(await lifecycle.locator('canvas').count(), 0, 'Page disposal releases canvas');
        assert.equal(await lifecycle.locator('.reveal-pending').count(), 0);
        console.log('pagehide/pageshow persisted and final disposal: PASS');
    } finally { await Promise.all(pages.map(page => page.close())); }
};
