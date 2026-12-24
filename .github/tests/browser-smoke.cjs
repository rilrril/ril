const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const out = path.resolve('browser-test-artifacts');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--disable-dev-shm-usage'
    ]
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', e => pageErrors.push(e.stack || e.message));
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  const check = (condition, message) => {
    if (!condition) throw new Error(message);
    console.log('PASS: ' + message);
  };

  try {
    await page.goto('file://' + path.resolve('index.html'), { waitUntil: 'load' });
    await page.waitForTimeout(1500);

    check(await page.locator('#menu').isVisible(), 'lobby is visible');
    check(await page.locator('#start').isVisible(), 'PLAY button is visible');
    check(await page.locator('#fatal').evaluate(el => el.classList.contains('hidden')), 'no fatal engine-load screen');
    check(await page.locator('#game canvas').count() === 1, 'Three.js renderer created a canvas');
    const webgl = await page.locator('#game canvas').evaluate(canvas => {
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      return !!gl;
    });
    check(webgl, 'WebGL context initialized');
    await page.screenshot({ path: path.join(out, '01-lobby.png') });

    await page.locator('#start').click();
    await page.waitForTimeout(500);
    check(await page.locator('#menu').evaluate(el => el.classList.contains('hidden')), 'PLAY enters the match');
    check(await page.locator('#ui').isVisible(), 'in-game HUD becomes visible');
    check(await page.locator('#slots .slot').count() === 6, 'six weapon slots rendered');
    await page.screenshot({ path: path.join(out, '02-battle-bus.png') });

    await page.keyboard.press('Space');
    await page.waitForTimeout(11000);
    check(await page.locator('#ui').isVisible(), 'HUD remains visible after jump and descent');
    check(await page.locator('#toast').textContent().then(t => t.includes('נחתת')), 'glider descent reaches the landing state');
    await page.screenshot({ path: path.join(out, '03-landed-gameplay.png') });

    await page.keyboard.press('KeyQ');
    await page.waitForTimeout(150);
    check(await page.locator('#toast').textContent().then(t => t.includes('קיר נבנה') || t.includes('אין מקום')), 'build input is processed');
    await page.keyboard.press('KeyM');
    await page.waitForTimeout(150);
    check(await page.locator('#map-screen').isVisible(), 'M opens the island map');
    await page.screenshot({ path: path.join(out, '04-map.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    check(await page.locator('#map-screen').evaluate(el => el.classList.contains('hidden')), 'Escape closes the map');

    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    check(await page.locator('#pause').isVisible(), 'Escape opens the pause menu');
    await page.screenshot({ path: path.join(out, '05-pause.png') });
    await page.locator('#resume').click();
    await page.waitForTimeout(150);
    check(await page.locator('#pause').evaluate(el => el.classList.contains('hidden')), 'resume closes the pause menu');

    check(pageErrors.length === 0, 'no uncaught page exceptions' + (pageErrors.length ? ': ' + pageErrors.join(' | ') : ''));
    check(consoleErrors.length === 0, 'no browser console errors' + (consoleErrors.length ? ': ' + consoleErrors.join(' | ') : ''));

    console.log('BROWSER_SMOKE_RESULT=PASS');
  } catch (error) {
    console.error('BROWSER_SMOKE_RESULT=FAIL');
    console.error(error.stack || error);
    console.error('PAGE_ERRORS=' + JSON.stringify(pageErrors));
    console.error('CONSOLE_ERRORS=' + JSON.stringify(consoleErrors));
    try { await page.screenshot({ path: path.join(out, 'failure.png'), fullPage: true }); } catch {}
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();