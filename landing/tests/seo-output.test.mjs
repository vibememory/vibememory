import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path, encoding = 'utf8') => readFileSync(new URL(`../${path}`, import.meta.url), encoding);

test('public landing emits complete search and social metadata', () => {
  const html = read('dist/index.html');
  assert.match(html, /<title>Vibe Memory — AI 에이전트용 공유 상태·기억 인프라<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]+"/);
  assert.match(html, /<link rel="canonical" href="https:\/\/vibememory\.io"/);
  assert.match(html, /<meta property="og:type" content="website"/);
  assert.match(html, /<meta property="og:image" content="https:\/\/vibememory\.io\/assets\/og-vibe-memory-v3\.png"/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
  assert.match(html, /<link rel="manifest" href="\/site\.webmanifest"/);
  assert.match(html, /type="application\/ld\+json"/);
  assert.match(html, /"@type":"SoftwareApplication"/);
  assert.match(html, /"@type":"WebSite"/);
  assert.match(html, /"codeRepository":"https:\/\/github\.com\/vibememory\/vibememory"/);
  assert.match(html, /\/assets\/deck\.css/);
  assert.match(html, /\/assets\/deck\.js/);
  assert.doesNotMatch(html, /hreflang=/);
  assert.doesNotMatch(html, /href="\/guide\.html/);
});

test('guide has its own canonical, metadata, and article schema', () => {
  const html = read('dist/guide.html');
  assert.match(html, /<title>AI 에이전트 연결 가이드 \| Vibe Memory<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/vibememory\.io\/guide"/);
  assert.match(html, /<meta property="og:type" content="article"/);
  assert.match(html, /"@type":"TechArticle"/);
  assert.match(html, /"dateModified":"2026-11-09"/);
});

test('product harness guides are canonical, structured, and independently discoverable', () => {
  const products = ['claude-code', 'codex', 'cursor', 'muse-code', 'hermes', 'openclaw', 'antigravity'];
  const index = read('dist/guide/harnesses.html');
  assert.match(index, /<link rel="canonical" href="https:\/\/vibememory\.io\/guide\/harnesses"/);
  assert.match(index, /"@type":"CollectionPage"/);
  for (const product of products) {
    const html = read(`dist/guide/${product}.html`);
    assert.match(html, new RegExp(`<link rel="canonical" href="https:\\/\\/vibememory\\.io\\/guide\\/${product}"`));
    assert.match(html, /"@type":"TechArticle"/);
    assert.match(index, new RegExp(`href="\\/guide\\/${product}"`));
  }
});

test('general chat guides are canonical, structured, and independently discoverable', () => {
  const index = read('dist/guide/chat.html');
  assert.match(index, /<link rel="canonical" href="https:\/\/vibememory\.io\/guide\/chat"/);
  assert.match(index, /"@type":"CollectionPage"/);
  for (const product of ['chatgpt', 'claude']) {
    const html = read(`dist/guide/${product}.html`);
    assert.match(html, new RegExp(`<link rel="canonical" href="https:\/\/vibememory\\.io\/guide\/${product}"`));
    assert.match(html, /"@type":"TechArticle"/);
    assert.match(index, new RegExp(`href="\/guide\/${product}"`));
  }
});

test('support page is public, canonical, and identifies its purpose', () => {
  const html = read('dist/support.html');
  assert.match(html, /<title>지원 \| Vibe Memory<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/vibememory\.io\/support"/);
  assert.match(html, /Vibe Memory Support/);
  assert.match(html, /GitHub Issues/);
  assert.match(html, /"@type":"ContactPage"/);
  assert.match(html, /localized-pages\.js/);
  for (const locale of ['ko-KR', 'en-US', 'zh-CN', 'ja-JP', 'es-ES', 'vi-VN', 'th-TH']) {
    assert.match(html, new RegExp(locale));
  }
});

test('hosted legal pages are public, canonical, and scoped away from self-hosting', () => {
  const privacy = read('dist/privacy.html');
  const terms = read('dist/terms.html');
  assert.match(privacy, /<title>개인정보처리방침 \| Vibe Memory<\/title>/);
  assert.match(privacy, /<link rel="canonical" href="https:\/\/vibememory\.io\/privacy"/);
  assert.match(privacy, /HOSTED SERVICE ONLY/);
  assert.match(privacy, /self-hosted 환경의 데이터 처리 책임/);
  assert.match(terms, /<title>이용약관 \| Vibe Memory<\/title>/);
  assert.match(terms, /<link rel="canonical" href="https:\/\/vibememory\.io\/terms"/);
  assert.match(terms, /Self-hosted deployments/);
  assert.match(terms, /Agent Runtime이 아닙니다/);
  assert.match(privacy, /localized-pages\.js/);
  assert.match(terms, /localized-pages\.js/);
  for (const locale of ['ko-KR', 'en-US', 'zh-CN', 'ja-JP', 'es-ES', 'vi-VN', 'th-TH']) {
    assert.match(privacy, new RegExp(locale));
    assert.match(terms, new RegExp(locale));
  }
});

test('private product routes are explicitly excluded from indexing', () => {
  for (const page of ['admin', 'admin/requests', 'admin/operators', 'admin/users', 'capture', 'connect', 'console', 'login']) {
    const html = read(`dist/${page}.html`);
    assert.match(html, /<meta name="robots" content="noindex, nofollow, noarchive"/);
    assert.doesNotMatch(html, /<link rel="canonical"/);
    assert.doesNotMatch(html, /property="og:/);
  }
});

test('crawl discovery files expose only canonical public pages', () => {
  const robots = read('dist/robots.txt');
  const sitemap = read('dist/sitemap.xml');
  const llms = read('dist/llms.txt');
  const manifest = JSON.parse(read('dist/site.webmanifest'));

  assert.match(robots, /Disallow: \/v1\//);
  assert.match(robots, /Sitemap: https:\/\/vibememory\.io\/sitemap\.xml/);
  assert.match(sitemap, /<loc>https:\/\/vibememory\.io\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/vibememory\.io\/guide<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/vibememory\.io\/guide\/harnesses<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/vibememory\.io\/guide\/chat<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/vibememory\.io\/guide\/chatgpt<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/vibememory\.io\/guide\/claude<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/vibememory\.io\/guide\/openclaw<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/vibememory\.io\/guide\/antigravity<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/vibememory\.io\/support<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/vibememory\.io\/privacy<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/vibememory\.io\/terms<\/loc>/);
  assert.doesNotMatch(sitemap, /\/console/);
  assert.match(llms, /Vibe Memory does not call an LLM/);
  assert.match(llms, /Product-specific harness guides/);
  assert.match(llms, /General chat guides/);
  assert.equal(manifest.name, 'Vibe Memory');
  assert.equal(manifest.start_url, '/');
});

test('social image is a valid 1200 by 630 PNG', () => {
  const image = read('dist/assets/og-vibe-memory-v3.png', null);
  assert.equal(image.subarray(1, 4).toString('ascii'), 'PNG');
  assert.equal(image.readUInt32BE(16), 1200);
  assert.equal(image.readUInt32BE(20), 630);
});

test('Cloudflare runs canonical redirects before static asset routing', () => {
  const config = JSON.parse(read('wrangler.jsonc'));
  const worker = read('src/worker.js');
  assert.equal(config.assets.run_worker_first, true);
  assert.match(worker, /url\.hostname === 'www\.vibememory\.io'/);
  assert.match(worker, /\['\/guide\.html', '\/guide'\]/);
  assert.match(worker, /\['\/index\.html', '\/'\]/);
  assert.match(worker, /\['\/privacy\.html', '\/privacy'\]/);
  assert.match(worker, /\['\/terms\.html', '\/terms'\]/);
});
