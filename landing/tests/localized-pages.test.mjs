import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const listeners = new Map();
globalThis.window = globalThis;
globalThis.location = {pathname: '/'};
globalThis.requestAnimationFrame = callback => callback();
window.vmCurrentLocale = () => 'ko';
window.addEventListener = (type, callback) => listeners.set(type, callback);
globalThis.document = {
  readyState: 'loading',
  addEventListener() {},
  querySelector() { return null; },
};

const source = fs.readFileSync(new URL('../public/assets/localized-pages.js', import.meta.url), 'utf8');
eval(source);

test('support and hosted legal documents cover every non-Korean locale', () => {
  const locales = ['en', 'zh', 'ja', 'es', 'vi', 'th'];
  const catalog = window.vmLocalizedPageCatalog;
  for (const locale of locales) {
    assert.match(catalog.support[locale].content, /<section id="security">/);
    assert.deepEqual(Object.keys(catalog.privacy[locale].sections), [
      'scope', 'data', 'purpose', 'sharing', 'retention', 'rights', 'security', 'english',
    ]);
    assert.deepEqual(Object.keys(catalog.terms[locale].sections), [
      'agreement', 'service', 'account', 'content', 'acceptable-use', 'third-party', 'availability', 'law', 'english',
    ]);
    assert.equal(catalog.privacy[locale].nav.length, 8);
    assert.equal(catalog.terms[locale].nav.length, 8);
  }
});

test('localized page runtime listens for language changes', () => {
  assert.equal(typeof window.vmApplyLocalizedPageTranslations, 'function');
  assert.equal(typeof listeners.get('vm-language-change'), 'function');
});
