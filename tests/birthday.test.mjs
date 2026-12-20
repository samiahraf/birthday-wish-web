import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../birthday.html', import.meta.url), 'utf8');

test('the heart is a real button, so keyboard and screen readers can open the card', () => {
  assert.match(html, /<button id="initial" type="button" onclick="startAnimation\(\)" aria-label="Open the birthday card">/);
  assert.doesNotMatch(html, /<div id="initial"/);
});

test('decorative canvases and heart are hidden from assistive tech', () => {
  assert.match(html, /<canvas id="bg" aria-hidden="true"><\/canvas>/);
  assert.match(html, /<canvas id="tree" aria-hidden="true"><\/canvas>/);
  assert.match(html, /<span class="heart" aria-hidden="true">/);
});

test('typed messages are announced politely', () => {
  assert.match(html, /<div id="message" role="status" aria-live="polite"><\/div>/);
});

test('keyboard focus is visible on the heart button', () => {
  assert.match(html, /#initial:focus-visible\{[^}]*outline:3px solid/);
});

test('reduced motion stops the pulse and skips drop, roll and typing', () => {
  assert.match(html, /@media \(prefers-reduced-motion: reduce\)\{\s*#initial \.heart\{animation:none\}/);
  const checks = html.match(/matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches/g) || [];
  assert.equal(checks.length, 2);
  assert.match(html, /heart\.x = rollToX; heart\.y = groundY;[\s\S]*?phase = 'settle';/);
});

test('the inline script still parses', () => {
  const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
  assert.doesNotThrow(() => new Function(script));
});

test('messages and palette are unchanged', () => {
  assert.match(html, /"Happy Birthday 🎂"/);
  assert.match(html, /const COLORS=\['#ff69b4'/);
});
