import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = path => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const runtime = read('public/assets/deck.js');
const styles = read('public/assets/deck.css');
const home = read('app/page.tsx');
const template = read('templates/index.html');
const support = read('components/SurfaceCapabilityGuide.tsx');
const agents = read('components/AgentSupportMatrix.tsx');

test('landing deck includes all eleven numbered frames', () => {
  const slides = [...template.matchAll(/data-slide="([0-9]{2})"/g)].map(match => match[1]);
  assert.deepEqual(slides, ['01','02','03','04','05','06','07','08','09']);
  assert.match(support, /data-slide=\{compact \? undefined : "10"\}/);
  assert.match(agents, /data-slide="11"/);
  assert.match(home, /\/assets\/deck\.css/);
  assert.match(home, /\/assets\/deck\.js/);
});

test('deck navigation supports controls, keyboard, wheel, touch, hashes, and fullscreen', () => {
  assert.match(runtime, /deck-previous/);
  assert.match(runtime, /deck-next/);
  assert.match(runtime, /deck-overview-list/);
  assert.match(runtime, /\['ArrowRight', 'PageDown', ' '\]/);
  assert.match(runtime, /addEventListener\('wheel'/);
  assert.match(runtime, /addEventListener\('pointerup'/);
  assert.match(runtime, /addEventListener\('hashchange'/);
  assert.match(runtime, /requestFullscreen/);
  assert.match(runtime, /window\.vmLandingDeck/);
});

test('deck stays progressive, responsive, and motion-safe', () => {
  assert.match(styles, /Without deck\.js the page remains a normal document/);
  assert.match(styles, /\.presentation-slide:not\(\.is-active\)/);
  assert.match(styles, /height:calc\(100dvh - 112px\)/);
  assert.match(styles, /@media\(max-width:720px\)/);
  assert.match(styles, /height:calc\(100dvh - 76px\)/);
  assert.match(styles, /@media\(prefers-reduced-motion:reduce\)/);
  assert.match(styles, /html\[data-theme="dark"\] \.deck-controls/);
});
