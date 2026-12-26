import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';

test('aquarium essay keeps the published text, conversation and photo together', () => {
  const slug = 'how-big-is-our-aquarium';
  const html = readFileSync(`public/writing/${slug}/index.html`, 'utf8');
  const md = readFileSync(`src/content/blog/${slug}.md`, 'utf8');
  const url = `https://mino.co.kr/writing/${slug}/`;
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(data.url, url);
  assert.ok(html.includes(`rel="canonical" href="${url}"`));
  assert.ok(existsSync('public' + new URL(data.image.url).pathname));
  for (const [,id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`));
  assert.equal((html.match(/class="chapter"/g)||[]).length, 9);
  assert.equal((html.match(/class="dialogue-step"/g)||[]).length, 7);
  assert.match(html, /<details class="conversation-disclosure"><summary>/);
  assert.match(html, /src="\/reactions.js"/);
  for (const [,text] of html.matchAll(/<(?:section id="s[0-9]" class="chapter"|article class="dialogue-step")[^>]*>(.*?)<\/(?:section|article)>/gs)) {
    for (const [,p] of text.matchAll(/<p>(.*?)<\/p>/gs)) assert.ok(md.includes(p), p);
  }
});
