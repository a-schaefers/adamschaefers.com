// The GitHub profile page says all the site does, and links all the code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { profile } from './github-profile.ts';

const org = readFileSync(new URL('../content/index.org', import.meta.url), 'utf8');
const published = org.slice(0, org.indexOf(':noexport:'));

test('every link and every item of the home page and Projects is on the GitHub page', () => {
    const page = profile(org);
    for (const [, url] of published.matchAll(/\[\[(https?:[^\]]+)\]/g)) assert.ok(page.includes(`(${url})`), url);
    const listed = published.match(/^- .*\\\\$/gm)!;
    assert.equal(page.match(/^- /gm)!.length, listed.length);
});

test('the headings are the site\'s, in its order', () => {
    assert.deepEqual(profile(org).match(/^##.*/gm), ['## Independent Systems Engineer & Creative Technologist', '### About', '### Founder of', '### Story', '### Latest', '### More projects']);
});

test('no Org markup is left in it', () => {
    assert.doesNotMatch(profile(org), /\[\[|@@|\\\\|#\+|:END:|~\w/);
});

test('a section gone missing is an error, not a shorter page', () => {
    for (const id of ['tagline', 'about', 'story', 'quest-log', 'projects']) {
        assert.throws(() => profile(org.replace(`:CUSTOM_ID: ${id}\n`, ':CUSTOM_ID: gone\n')), new RegExp(id));
    }
    assert.throws(() => profile(org.replace('[[https://schaefersgroup.com]', '[[https://example.com]')), /schaefersgroup\.com/);
});
