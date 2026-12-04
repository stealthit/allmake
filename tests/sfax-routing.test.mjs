import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const origin = process.env.SFAX_TEST_ORIGIN || 'http://127.0.0.1:8772';
const read = (path, options = {}) => fetch(new URL(path, origin), {
  headers: { 'accept-language': 'en-US,en;q=0.9' }, ...options,
});

test('SFAX opens without a locale redirect at both entry spellings', async () => {
  for (const path of ['/sfax', '/sfax/', '/sfax/index.html']) {
    let response = await read(path, { redirect: 'manual' });
    if (path === '/sfax/' && response.status === 308) {
      assert.equal(new URL(response.headers.get('location'), origin).pathname, '/sfax');
      response = await read(path);
    }
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, /SMART FACTORY AX/);
    assert.match(html, /src="\/sfax\/app\.js/);
    assert.match(html, /href="\/sfax\/concept\.css/);
    assert.match(html, /href="\/sfax\/assets\/제조AX_솔루션_소개자료\.pdf(?:\?v=[^"\s]+)?" download/);
  }
});

test('styles, fonts, dynamic 3D modules and supplied images resolve under SFAX', async () => {
  for (const [path, type] of [
    ['/sfax/styles.css', /text\/css/],
    ['/sfax/concept.css', /text\/css/],
    ['/sfax/solutions.css', /text\/css/],
    ['/sfax/project-management.css', /text\/css/],
    ['/sfax/navigation.mjs', /javascript/],
    ['/sfax/app.js', /javascript/],
    ['/sfax/solution-dialog.mjs', /javascript/],
    ['/sfax/implemented-samples.mjs', /javascript/],
    ['/sfax/implemented-model.mjs', /javascript/],
    ['/sfax/implemented-scene.mjs', /javascript/],
    ['/sfax/implemented-samples.css', /text\/css/],
    ['/sfax/warehouse-scene.js', /javascript/],
    ['/sfax/assets/vendor/three/three.module.js', /javascript/],
    ['/sfax/assets/vendor/three/three.core.js', /javascript/],
    ['/sfax/assets/ax-regular.woff2', /font|woff/],
    ['/sfax/assets/factory.jpg', /image/],
    ['/sfax/assets/partner-safety.jpg', /image/],
    ['/sfax/assets/partner-groupware.jpg', /image/],
    ...['mes-wms','big-data','safety','groupware','vision-ai','digital-twin'].map(key => ['/sfax/assets/solution-examples/' + key + '.webp', /image\/webp/]),
  ]) {
    const response = await read(path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get('content-type'), type, path);
  }
});

test('downloaded brochures exactly match the reviewed four-page export', async () => {
  const expected = createHash('sha256').update(await readFile(new URL('../public/sfax/assets/제조AX_솔루션_소개자료.pdf', import.meta.url))).digest('hex');
  for (const name of ['제조AX_솔루션_소개자료.pdf', '제조AX_공동제안_소개자료.pdf', '스텔스인터렉티브_스마트팩토리_AX_솔루션.pdf']) {
    const response = await read('/sfax/assets/' + encodeURIComponent(name));
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /application\/pdf/);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.equal(createHash('sha256').update(bytes).digest('hex'), expected);
    assert.equal((bytes.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length, 4);
  }
});

test('similar names still use locale routing and existing homepage entries stay available', async () => {
  const response = await read('/sfax-other', { redirect: 'manual' });
  assert.ok([307,308].includes(response.status));
  assert.equal(new URL(response.headers.get('location'), origin).pathname, '/en/sfax-other');
  for (const path of ['/ko','/en','/ko/portfolio','/websample']) {
    const page = await read(path);
    assert.equal(page.status, 200, path);
    assert.doesNotMatch(await page.text(), /id="demo-preview-title"/);
  }
});
