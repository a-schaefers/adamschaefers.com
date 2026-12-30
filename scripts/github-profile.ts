// The GitHub profile page (github.com/a-schaefers, the README of a-schaefers/a-schaefers),
// written from content/index.org, so it says what the site says, in the same order:
//
//   node scripts/github-profile.ts [README.md]     (without a file: to the terminal)
//
// What differs, since people come to GitHub for code: every project links its repository, the
// companies' too (CODE), and the photo is left out (GitHub shows the account's own beside it). A section or a repository gone missing is an error, never a
// shorter page. The profile repository's own workflow runs this on what master has.

import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SITE = 'https://adamschaefers.com';
// The public code behind the companies in Founder of, which the site doesn't link.
const CODE: Record<string, string> = {
    'https://enchant.games': 'https://github.com/LandOfEnchantment/enchant.games',
    'https://heartlandmetalindustries.com': 'https://github.com/a-schaefers/heartlandmetalindustries.com',
    'https://merecatholicity.com': 'https://github.com/merecatholicity/merecatholicity.com',
};
const isCode = (url: string) => url.startsWith('https://github.com/');

// The body of the section with this CUSTOM_ID: no heading, properties, comments or HTML blocks.
function section(org: string, id: string): string {
    const part = org.split(/^\*\* /m).find(s => s.includes(`\n:CUSTOM_ID: ${id}\n`));
    if (!part) throw new Error(`index.org has no section ${id}`);
    return part.slice(part.indexOf(':END:') + 5)
        .replace(/^-----[^]*/m, '')
        .replace(/^#\+BEGIN_EXPORT html\n[^]*?^#\+END_EXPORT\n/gm, '')
        .replace(/^# .*\n/gm, '')
        .replace(/^#\+(NAME|ATTR_HTML|INCLUDE): .*\n/gm, '');
}

const code = (s: string) => s.includes('`') ? `\`\` ${s} \`\`` : `\`${s}\``;

// Org's inline markup as Markdown.
const inline = (s: string) => s
    .replace(/@@html:<a href="(\/[^"]*)">(.*?)<\/a>@@/g, (_, path, text) => `[${text}](${SITE}${path})`)
    .replace(/\[\[([^\]]+)\]\[([^\]]+)\]\]/g, '[$2]($1)')
    .replace(/(^|\s)~([^~]+)~/g, (_, before, text) => before + code(text))
    .replace(/ \\\\\n\s*/g, '<br>')
    .trim();

interface Item { title: string; note: string; text: string; site?: string; repo?: string }

// A section's list: "- *Title* \\", its words, then (on the site) its line of links.
function items(body: string): Item[] {
    return body.split(/^- /m).slice(1).map(raw => {
        const [head, ...lines] = raw.trim().split('\n').map(l => l.trim());
        const links = lines.filter(l => l.startsWith('@@html:<span class="links">')).join(' ');
        const text = inline(lines.filter(l => !l.startsWith('@@html:<span')).join(' '));
        const m = head.match(/^(?:\[\[([^\]]+)\]\[([^\]]+)\]\]|\*(.+?)\*)\s*(\(.*\))?\s*\\\\$/);
        if (!m || !text) throw new Error(`index.org: can't read the item "${head}"`);
        const urls = [...links.matchAll(/\[\[([^\]]+)\]/g)].map(u => u[1]);
        return {
            title: m[2] ?? m[3], note: m[4] ?? '', text,
            site: m[1] ?? urls.find(u => !isCode(u)),
            repo: m[1] ? CODE[m[1]] : urls.find(isCode),
        };
    });
}

function name({ title, note, site, repo }: Item): string {
    const to = site ?? repo;
    return `**${to ? `[${title}](${to})` : title}**${note && ` ${note}`}${site && repo ? ` ([Git](${repo}))` : ''}`;
}
const entry = (i: Item) => `- ${name(i)}<br>${i.text}`;
// The small ones take a line each: "**[embr.el](...)**, a web browser inside Emacs."
const line = (i: Item) => `- ${name(i)}, ${i.text.replace(/^(A|An|The|My|Your|Video)\b/, w => w.toLowerCase())}`;

export function profile(org: string): string {
    const roles = [...(org.match(/<p class="roles">.*<\/p>/)?.[0] ?? '').matchAll(/<span>(.*?)<\/span>/g)].map(r => r[1]);
    if (!roles.length) throw new Error('index.org has no roles');
    const title = org.match(/^\*\* (.+?) :view:\n:PROPERTIES:\n:CUSTOM_ID: tagline\n/m)?.[1];
    if (!title) throw new Error('index.org has no section tagline');
    const [about, founded] = section(org, 'about').split(/^#\+HTML: <h3 class="founded-title">Founder of<\/h3>\n/m);
    if (!founded) throw new Error('index.org has no Founder of');
    const companies = items(founded);
    for (const site of Object.keys(CODE)) {
        if (!companies.some(c => c.site === site)) throw new Error(`Founder of has no ${site}: see CODE`);
    }
    const blocks = [
        `## ${title}`,
        roles.join(' · '),
        '### About', inline(about),
        '### Founder of', companies.map(entry).join('\n'),
        '### Story', inline(section(org, 'story').replace(/^#\+(BEGIN|END)_aside\n/gm, '').replace(/^#\+HTML: <h3>(.*)<\/h3>$/gm, '**$1**')),
        '### Latest', inline(section(org, 'quest-log').split(/^- /m)[0]), items(section(org, 'quest-log')).map(entry).join('\n'),
        '### More projects', items(section(org, 'projects')).map(line).join('\n'),
    ];
    return `<!-- Written by scripts/github-profile.ts in a-schaefers/adamschaefers.com from the site's own words. Edit content/index.org there. -->\n\n${blocks.join('\n\n')}\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const text = profile(readFileSync(new URL('../content/index.org', import.meta.url), 'utf8'));
    if (process.argv[2]) writeFileSync(process.argv[2], text);
    else process.stdout.write(text);
}
