const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const playwrightCandidates = [
    process.env.PLAYWRIGHT_MODULE,
    'C:/Users/patai/AppData/Local/npm-cache/_npx/de56a0059759c86a/node_modules/playwright',
    'C:/Users/patai/AppData/Local/npm-cache/_npx/fd3bca3c548369c0/node_modules/playwright',
    'playwright'
].filter(Boolean);

let chromium;
for (const candidate of playwrightCandidates) {
    try { ({ chromium } = require(candidate)); break; } catch { /* Tenta a proxima instalacao local. */ }
}
if (!chromium) throw new Error('Playwright não encontrado. Defina PLAYWRIGHT_MODULE com o caminho do módulo.');

const root = path.resolve(__dirname, '..');
const ptRequired = ['Fred Rose', 'Vértice Finance', 'Sistema de Biblioteca', 'API REST de Tarefas', 'Estágio em TI'];
const enRequired = ['Fred Rose', 'Vértice Finance', 'Library System', 'Task Management REST API', 'IT Internship', '679 unit tests', 'English — Intermediate'];
const outputs = [
    { name: 'principal', source: 'curriculo.html', file: 'curriculo-fred-rose.pdf', ats: false, required: ptRequired },
    { name: 'ats', source: 'curriculo.html', file: 'curriculo-fred-rose-ats.pdf', ats: true, required: ptRequired },
    { name: 'en', source: 'resume-en.html', file: 'resume-fred-rose-en.pdf', ats: false, required: enRequired },
    { name: 'en-ats', source: 'resume-en.html', file: 'resume-fred-rose-en-ats.pdf', ats: true, required: enRequired }
];

(async () => {
    const browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : undefined, headless: true });
    try {
        for (const output of outputs) {
            // 188 mm x 279 mm: area util de uma A4 com as margens definidas no CSS.
            const page = await browser.newPage({ viewport: { width: 711, height: 1055 } });
            const errors = [];
            page.on('pageerror', error => errors.push(error.message));
            await page.goto(pathToFileURL(path.join(__dirname, output.source)).href, { waitUntil: 'load' });
            if (output.ats) await page.evaluate(() => document.body.classList.add('ats'));
            await page.emulateMedia({ media: 'print' });
            await page.evaluate(() => document.fonts.ready);
            const metrics = await page.evaluate(() => ({
                scrollHeight: document.documentElement.scrollHeight,
                clientHeight: document.documentElement.clientHeight,
                overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
                title: document.title,
                text: document.body.innerText
            }));
            assert.equal(metrics.overflow, false, `${output.name}: overflow horizontal`);
            assert.deepEqual(errors, [], `${output.name}: erro no documento`);
            for (const required of output.required) {
                assert.ok(metrics.text.includes(required), `${output.name}: conteúdo ausente: ${required}`);
            }
            for (const forbidden of ['Desenvolvedor Full Stack Júnior', 'Portfólio — Em desenvolvimento', 'Entregador', 'Delivery Driver', 'Junior Developer', 'Desenvolvedor Júnior']) {
                assert.ok(!metrics.text.includes(forbidden), `${output.name}: conteúdo antigo: ${forbidden}`);
            }
            const destination = path.join(root, 'assets', 'documentos', output.file);
            await page.pdf({
                path: destination,
                format: 'A4',
                printBackground: true,
                preferCSSPageSize: true,
                tagged: true,
                outline: true
            });
            const pdf = fs.readFileSync(destination).toString('latin1');
            const pageCount = (pdf.match(/\/Type \/Page\b/g) || []).length;
            assert.equal(pageCount, 1, `${output.name}: o PDF gerou ${pageCount} páginas`);
            const linkCount = (pdf.match(/\/Subtype \/Link/g) || []).length;
            assert.ok(linkCount >= 8, `${output.name}: links clicáveis ausentes`);
            const screenshot = path.join(__dirname, `.preview-${output.name}.png`);
            await page.screenshot({ path: screenshot, fullPage: true });
            console.log(`${output.name}: ${destination} (${fs.statSync(destination).size} bytes)`);
            console.log(`${output.name}: preview ${screenshot}`);
        }
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
