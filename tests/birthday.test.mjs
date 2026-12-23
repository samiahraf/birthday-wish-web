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

test('each finished line is announced once, not every character', () => {
  // the visual typewriter is hidden from assistive tech; a separate
  // visually-hidden live region gets each complete line exactly once
  assert.match(html, /<div id="message" aria-hidden="true"><\/div>/);
  assert.match(html, /<div id="announcer" class="sr-only" role="status" aria-live="polite"><\/div>/);
  assert.match(html, /\.sr-only\{position:absolute;width:1px;height:1px;overflow:hidden/);
  // announcer is set when a line finishes, never inside the typing tick
  assert.match(html, /clearInterval\(iv\);\s*announce\(txt\);/);
  assert.doesNotMatch(html, /sp\.textContent=txt\.substring\(0,ci\);[^}]*announcer/);
  assert.equal((html.match(/announce\(/g) || []).length, 3);
});

test('reduced motion announces all lines at once', () => {
  assert.match(html, /announce\(LINES\.join\(' '\)\);/);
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

test('identical consecutive lines are announced again', () => {
  // the live region is cleared first and the line is set a moment
  // later, so setting the same text twice is still a change
  assert.match(html, /function announce\(text\)\{\s*announcer\.textContent='';\s*setTimeout\(\(\)=>\{ announcer\.textContent=text; \},30\);/);
});
