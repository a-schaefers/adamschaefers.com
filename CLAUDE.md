# CLAUDE.md

Edit the Org sources in `content/`. The HTML, the feed and the sitemap are
build output: git ignores them, and CI builds and deploys them on every merge.
`README.md` covers repo setup only. After editing, build and look with:

    make build      # or make run: http://localhost:8000, rebuilt on save

The layout: `content/` is what the site says (`index.org`; `blog.org` and
`blog/`; `off-the-clock.org` and `off-the-clock/`, each travelog's poster
beside its entry). `static/` is served as it is at the site root (`images/`,
`me-2026-12-25-porch.jpg`, `robots.txt`; its `fonts/README.md` documents the fonts, which come
from npm). `src/` is the TypeScript and `site.css`. `site.el` and `scripts/`
are the build; the three Workers have their folders. Everything generated goes
to `build/` (the compiled script and styles, every page, the feed, the sitemap)
and then `public/` (exactly what is served); neither is committed. Paths in
Org files and, unless said otherwise, in this file are the site's addresses:
`images/me-2026-12-25-porch.jpg` is `static/me-2026-12-25-porch.jpg` in the repository.

Every change reaches `master` through a pull request (`scripts/ship.sh`), and
the merge is the deploy: `.claude/rules/cicd.md` is the pipeline. The
repositories' GitHub settings and the zone's Cloudflare configuration are
Terraform (`terraform/`, its README): change them there, never by hand; the
merge plans in CI and applies after the owner's review.

The site is one page, built by `site.el`. `index.html` is `content/index.org`
exported without its `:view:` sections; those sections and the collections
(below) go into a JSON blob in the page head (`#site-data`), so the first
load carries everything. The menu is static HTML (`site-tabs` in `site.el`:
each tab's route, address, label and icon); `src/app.ts` (lit-html, from npm)
marks the open tab and renders one view at a time from it. The build also draws
each page's own view into its `<main>` (the home's three sections, a view's
section; the collections' listings and the sitemap only app.ts draws), so it is
on screen before the script runs, which clears and redraws it. Each view
has a real address (`/` for About, `/projects/`, `/inquiries/`, `/sitemap/`, and for
each collection `/blog/`, `/blog/2/`, `/blog/<entry slug>/`), and the build
writes the page at each: `index.html` again, with that view's title and
preview tags (below), plus `404.html` for any other path (served with a
404; app.ts shows Page not found, pointing at the view the path's first part
names, if any). `src/app.ts` catches
links between views and switches without a page load (History API), so the
address bar always holds the view's own address. The page has
`<base href="/">`, so relative links reach the same files from every address,
and app.ts follows bare `#anchors` on the page they're on. Old hash routes
(`/#store`, still in links out there) show the view and give way to its
address. Link views by address (`<a href="/inquiries/">`), not `#inquiries`.
A section is shown by tagging it `:view:` and listing it under a tab
in `TABS` in `src/app.ts` (About, the home page, shows the line at its top, `tagline`, then one blog post shown off, `featured`, `about`, the LinkedIn recommendations, `kind-words`, which `src/words.ts` pages through, `story`, and Latest, `quest-log`; Projects shows `projects`, which starts with the `best-work` list it includes from Latest; About's `:DESCRIPTION:` is the previews' fallback text); the tab itself is in `site-tabs` in `site.el`.
All the code is TypeScript, and npm manages everything from outside
(`package.json`, pinned; nothing vendored). `make build` compiles first
(`scripts/build.ts`): esbuild bundles `src/app.ts` and all it imports (lit-html,
`src/contact.ts`, `src/store.ts`, the About photo's `src/profile.ts`, the course's `src/course.ts`,
`src/zoom.ts`, which they, the store and posts enlarge pictures with, `src/copylink.ts`,
the copy-link icon on products and post headings, and `src/video.ts`, the videos'
streaming) into one `js/app.<hash>.js`, and hls.js apart into `js/hls.<hash>.js`
(which `src/video.ts` imports only when a video plays where it's needed), and
Tailwind compiles `src/site.css`
into `site.<hash>.css`; a browser keeps both for good, a change being a new name.
`make typecheck` checks every TypeScript project (each has its own
`tsconfig.json`: the browser's code, each Worker, their tests, the Node scripts).
Node runs the tests and scripts as they are (`node scripts/check-dist.ts`), and
wrangler compiles the Workers.
The menu (the name at its left), the Emacs course (index.org's Emacs course
section) and the footer (`site.el`, with the GitHub, Sitemap, Privacy and Terms
links) are written once and frame every view, in one column. The profile photo
(`me-2026-12-25-porch.jpg`) is on the home page only, whole, and grows on a click. The
course's thumbnails are `images/course/<video id>.jpg`, served from here so a
page view reaches no YouTube server.
The privacy policy and terms of service (`/privacy-policy/`,
`/terms-of-service/`) are `:view:` sections in index.org, routed through
`PAGES` in `src/app.ts`; keep the policy in step with what the site and
`license-worker/` actually collect and who they send it to.
Link previews (social media, chat apps) and crawlers read HTML without running
JavaScript and drop everything after `#`; that's why views have real
addresses. Every view, product, entry and later listing page has its page
(`build/store/index.html`, `build/store/backseat-driver/index.html`,
`build/off-the-clock/<slug>/index.html`; listed in `build/share-pages.txt`, which the
build uses to drop pages that are gone), and each carries its
title, a description and a picture. Set them in
the Org sources: `:DESCRIPTION:` and `:IMAGE:` properties on a view's heading,
`#+DESCRIPTION` and `#+IMAGE` in `blog.org`, `off-the-clock.org` and each
entry, `data-share-image` on a product's `<article>` (previews want PNG or
JPEG, not WebP). Without them: the first paragraph or excerpt, a travelog's
poster, and `images/og-2026-12-25-c.jpg` (the 1200x630 card of the name, title, profile photo and
roles). `index.html` carries the home page's preview tags.
The styles are Tailwind (v4), configured in `src/site.css`: the palette, fonts and
animations are its theme, and its breakpoints are `phone:` (the bottom tab bar
up to 56rem) and `narrow:` (40rem). Markup the
TypeScript renders (`src/`) and `site.el` writes (the menu's and footer's
frames) carries utility classes. Markup Org writes and index.org's own HTML
blocks (About's photo, the course, the products) keep semantic classes, styled in `site.css`
with `@apply`; Tailwind reads only `src/` and `site.el` for classes, so a
utility class in index.org does nothing. No preflight: the browser's defaults
are the reset, with `site.css`'s base layer on top. Org's section wrappers are
`.outline-2`, which `site.css` keeps from becoming Tailwind's 2px outline.

A collection is a folder of dated entries plus an index file, listed newest
first and paginated: the Blog (`content/blog/`, `content/blog.org`) and Off the
clock (`content/off-the-clock/`, `content/off-the-clock.org`). Both are declared in
`site-collections` in `site.el` and as tabs with `collection:` in `TABS`.
Entries are `DIR/YYYY-MM-DD-slug.org`: date from the file name, title from
`#+TITLE`, listing excerpt from `#+DESCRIPTION` or the first paragraph. An
entry with `#+VIDEO` (and `#+POSTER`) shows as that video, its text the
caption; that's every Off the clock entry (travelogs). The video is an
address on the media domain (`#+VIDEO: https://media.adamschaefers.com/evia.mp4`,
below). A post's `#+FEATURED` picture or video (`#+FEATURED:
https://media.adamschaefers.com/farming.mp4`) stands beside its opening text
on wide screens and above it on narrow ones, its `#+DESCRIPTION` (if it has
one) as the caption under it, and its listing shows it small: the
picture, or the video's poster, which is `#+POSTER` or else the video's own
address ending `.jpg` (the admin uploads it with the video); it is the post's
link-preview picture too, and the feed's item carries it. Within any entry, a link with
no description to a picture or video shows it there (`site-inline-media-rules`
and `site--format-media` in `site.el`): `[[file:blog/photo.jpg]]` (a file in
the repo, by its site address) or `[[https://media.adamschaefers.com/clip.mp4]]`
(a video plays, with its poster when the `.jpg` beside it answers), pictures
lazily, `#+CAPTION:` above it for a caption. They float beside the text by
turns, right first (left first after a featured one), each starting below the
last; `#+ATTR_HTML: :class wide` above one spans the column instead. Narrow
screens stack them. Entry HTML is shown from the site root, so link files in the repo as
`blog/...`, `off-the-clock/...` (a travelog's poster, `off-the-clock/<name>.jpg`,
sits beside its entry). A post's pictures (featured and in the text) enlarge on a
tap, as the profile photo does. Each heading gets an id from its title
(`site--heading-ids`: "Don't forget how to code" is `#dont-forget-how-to-code`)
unless it has a `:CUSTOM_ID:`, and app.ts gives it an icon that copies the
post's address at it. Footnotes (`[fn:name]`, defined at the end of the
section that uses them, before the next heading) show at the end of the section
that first refers to each, small (`site--section-footnotes`); a number and its
note link to each other.
Links out of the site open in a new tab. An entry's `#+LICENSE` (linked to `#+LICENSE_URL`, its
deed) closes its text as a small notice (`site--license-html`), and `make pdf`
prints it on the copyright page. The index file holds the
collection's title, intro and `#+POSTS_PER_PAGE` (Off the clock: 12).

Drafts (2026-10-24) are entries in a collection's `drafts/` folder
(`content/blog/drafts/2026-11-01-slug.org`), named like any entry (one with no
date is allowed, listed first, with no date); publishing one is moving it up
into `content/blog/`. A draft is at the address it will have when live
(`/blog/2026-11-01-slug/`), so links to it work locally and keep working after
the move. Only a local build has them (`site--drafts-p` in `site.el`): `make
run` always, and `make build` unless `DRAFTS=0`. They are listed above the
entries on the listing's first page, each marked Draft (with its date, if it
has one), and open at their addresses; they are never in `rss.xml` or
`sitemap.xml`. A build with `CI` set (GitHub Actions sets it) or `DRAFTS=0`
reads nothing in `drafts/`, and `scripts/dist.sh` copies none of the folder's
files (it copies them only beside built drafts, `build/drafts.txt`, and never
its `.KEEP`, which keeps the empty folder in git). So drafts can sit on
`master`, and the merge puts none of them on the site (the repository is
public, though: GitHub shows them to anyone who looks). A draft's own picture
goes in its `drafts/` folder (`[[file:blog/drafts/photo.jpg]]`; tracked, as
dist copies only what git knows) and stays off the site; when the draft goes
live, move the picture up beside it and drop `drafts/` from its link.
`DRAFTS=0 make build` builds exactly what the site serves, and `make check`
builds that way: its `check-dist` fails if anything from a
`drafts/` folder (a file, a draft's page, listing entry, `#site-data` entry,
feed item or sitemap entry) is in `public/` or `build/`, so it fails after a
local `make build` with drafts.

The book (`2026-11-06-machines-of-borrowed-grace.org`) was published on
2026-11-06, in `content/blog/` with its featured picture (`blog/ai-crusades.jpg`;
the pictures of the posts it replaced stay in `content/blog/drafts/`, off the
site). The addresses of the posts it replaced redirect to it
(`site-worker/_redirects`). It is also a PDF: `make pdf` (`scripts/pdf.sh`) sets
the same Org file the site is built from as `build/pdf/machines-of-borrowed-grace.pdf`
and as `build/pdf/machines-of-borrowed-grace-paperback.pdf`, the interior for
Kindle Direct Publishing (6x9, the gutter inside, black links, as
../merecatholicity.com's book). Org to LaTeX to PDF: Emacs exports the text
(`scripts/pdf.el`, which documents what differs from the site: the hand-written
contents and the paragraph offering the PDF are left out, the opening line
under the title goes on the title page, the post's
`@@html:...@@` becomes Org, straight quotes are set as printers' quotes, a
table's columns wrap in a longtable) and pdflatex sets it in `scripts/pdf.tex`. The Org file needs nothing for it: a
note is defined where the site wants it, and LaTeX puts it at the foot of the
page that first refers to it, with the site's number. The same sources and TeX
Live give the same bytes. Nothing but `make pdf` builds it (not `make build`,
`make run` or CI, none of which has TeX). `make pdf` also writes
`content/blog/machines-of-borrowed-grace.pdf`, the one the site serves (linked
above the book's contents), committed like a post's picture:
`scripts/hooks/pre-commit` runs it for every commit that changes the book, its
picture or `scripts/pdf.*`, adding the PDF to that commit (once per clone:
`git config core.hooksPath scripts/hooks`; it refuses when those files have
unstaged changes, and needs Emacs and TeX Live where it runs).

The build also writes `rss.xml`, one feed for both collections (a reader
subscribes once): every entry in full, newest first, tagged with its
collection as `<category>`, site-relative links made absolute against
https://adamschaefers.com/ and videos as enclosures. Items link to the
entries' addresses; their guids keep the old `#route` form, so readers don't
show every entry again. It also writes `sitemap.xml`, every page for
crawlers; the `/sitemap/` view lists them for people.
`static/robots.txt` points at `sitemap.xml`. Nothing the build writes is
committed: git ignores `build/` (the compiled script and styles, every page,
the feed, the sitemap, `share-pages.txt` and `assets.txt`), the Workers'
`src/admin-page.gen.ts` (below) and `public/`. `make build` ends with
`scripts/dist.sh`, which assembles `public/`: exactly what the site serves
(from `build/`, the pages and the hashed styles, script (with its source map)
and fonts; `static/` as it is, at the site root; every non-Org file under
`content/`, at its path under the site root; not the TypeScript,
`node_modules`, the Org sources or the Workers), plus `_headers` and
`_redirects` from `site-worker/`.

Hosting (2026-10-11; before it, GitHub Pages served the repository as it was):
`site-worker/` is the Worker `adamschaefers-site`, on the route
`adamschaefers.com/*` (the apex's DNS record is a proxied placeholder). It
serves `public/` as Workers Static Assets: `/store` redirects to `/store/`,
any path without a page gets `404.html` with a 404, pages carry
`max-age=0, must-revalidate` and an ETag (a 304 when nothing changed), and
the hashed styles and scripts are kept for good (the `_headers` dist writes).
Static asset requests never run the Worker's script, cost nothing and don't
count toward the account's 100,000 Worker requests a day (the free plan,
shared with merecatholicity.com); only `/admin` runs it. Never add `"cache"`
(Workers caching) to its `wrangler.jsonc`: it would bill every asset request
as the Worker's (a test keeps it out). A deploy uploads only the changed files
and switches them all at once; `npx wrangler rollback -c
site-worker/wrangler.jsonc` goes back a version, files and all. No zone purge
reaches these files (tested 2026-10-11) and none is needed: each deploy serves
its own. `version.json` (`scripts/dist.sh`) names the script's and styles'
hashes, and `src/version.ts` offers a tab left open over a deploy "Reload"
(never reloading by itself). When checking the live site, add a throwaway
query (`?probe=$RANDOM`), as `scripts/smoke.sh` does.

Videos, pictures and files too big or too changeable for git live in R2, the
bucket `adamschaefers-media`, which R2 itself serves at
https://media.adamschaefers.com/ (the bucket's custom domain: Cloudflare's
edge cache, range requests so videos seek, no Worker involved). Manage them at
https://adamschaefers.com/admin/ (`site-worker/src/admin.ts`, behind the
Cloudflare Access application "adamschaefers.com assets admin",
adam.schaefers@icloud.com): upload one (up to 100 MB a file), pick a video's poster (Poster: play or drag to a
frame; the admin reads the file from its own origin, `GET
/admin/api/media/<name>`, so it may copy the frame), copy its Org line
(`#+VIDEO: https://media.adamschaefers.com/evia.mp4`, `[[https://media.adamschaefers.com/photo.jpg]]`)
or its address, delete one (a video with its streaming files). An upload is kept in caches an hour; replacing or
deleting one purges it from Cloudflare's edge at once (the Worker secret
`PURGE_TOKEN`), but a browser that has it keeps it up to the hour, so a
changed file still gets a new name (the admin refuses a taken name unless
Replace is ticked). `purge-cache.yml` empties the media domain's cache by hand. `make check` asks for every media address a page names, and the feed
gives each video's size from its answer. The old `/videos/<name>.mp4`
addresses redirect there (`site-worker/_redirects`).

Videos stream adaptively (2026-10-14). A video `NAME.mp4` is a set of files
(`site-worker/src/ladder.ts` makes and documents it): `NAME.mp4`, the largest
size as a plain MP4 (what pages name, the feed's enclosure, and what plays
without JavaScript or where HLS fails); `NAME.jpg`, its poster; and its HLS:
`NAME.m3u8`, a master playlist of up to three sizes (720p, 480p, 360p, never
larger than the source; bitrates about 1.25 Mbps, 630 and 385 kbps), each
`NAME.hls/<h>.m3u8` with its 2-second segments by byte range in one fragmented
`NAME.hls/<h>.mp4` (CMAF, picture and sound together; `.mp4` so the edge
caches it). All are H.264 High + AAC, yuv420p, a key frame every 2 seconds in
every size (so the player can change size at any segment), at most 30 fps,
index first, without metadata (an iPhone's holds where it was shot); AAC sound
is copied when it is no heavier than 160 kbps, else made 96 kbps. The build
marks each video whose `.m3u8` answers (`site--hls` in `site.el`: `data-hls`
on inline videos, `hls` on entries in `#site-data`), and `src/video.ts` streams
it: Safari and every iOS browser play the playlist themselves; elsewhere, at
the first play, hls.js (its light build, from npm, bundled apart as
`js/hls.<hash>.js` and fetched only then, or when a pointer reaches the video)
takes the video up where it was, choosing each segment's size from the
bandwidth it measures and the player's size on screen, stepping down rather
than stalling; anything failing puts the MP4 back. Measured 2026-10-14 at 1
Mbps: the farm video stalled 15 times (52 s) as one 1080p MP4, and played
straight through, after a 4 s start, as HLS. hls.js reads the media domain
from another origin, so it answers CORS (Terraform: a response-header rule
sets `Access-Control-Allow-Origin: *` on every answer, cached ones too, since
R2 adds it only when a request carries an Origin and the edge keeps whichever
answer came first; and the bucket's CORS policy answers preflights).
`scripts/smoke.sh` checks a playlist answers with it.
The admin page makes all of it in the browser before uploading (Mediabunny on
WebCodecs, the device's own video hardware), so an iPhone's HEVC `.mov` goes up
from the phone as is: each size encoded (rotation baked into the frames), the
HLS files packaged from them, a poster frame picked (from a quarter in), then
everything uploaded, the streaming files first and the MP4 and poster last,
with bars for the conversion and the upload. Replacing a video clears its old
streaming set first. A browser that can't encode the sound after all (some
say they can and fail) copies AAC as it is, or leaves the sound out and says
so; one that can't encode H.264, or decode the codec, says so. Then make it on
a computer: `node scripts/video.ts <file or URL> <name>.mp4` (ffmpeg encodes
each size, `ladder.ts` packages the same set into `build/video/`), and
`--upload` puts it in R2 with wrangler (`--replace` for a taken name, which
also purges the old copies), with `CLOUDFLARE_API_TOKEN` set to the account
token (../merecatholicity.com's `ci.env`, `CLOUDFLARE_ROOT_TOKEN`). Several
clips meant to play as one get joined into one file (ffmpeg) first. The five
videos up on 2026-10-14 were remade with it from what was live (each MP4
28-48% lighter, SSIM 0.96-0.99 against the old one); the old files are in
`~/media-originals-2026-10-14/` on Adam's machine.

The fonts are npm packages, listed in `site-fonts` in `site.el`: Hanken
Grotesk (the text, preloaded), Belleza (the name and the page titles), Fira Code
(code) and the flag font, which draws flag emoji Windows lacks. The colors and
the type follow makotofujimura.com.
The build publishes each under a hashed name in `fonts/` and points `site.css`
at it, so browsers keep them for good. Nothing loads from Google Fonts. See
`static/fonts/README.md`.

Each Worker's admin page (the assets at `/admin/` here, the licenses below)
has its script in `src/admin-page.ts` and its styles in `src/admin-page.css`
(Tailwind, the site's palette): `scripts/build.ts` compiles them into
`src/admin-page.gen.ts`, which the Worker inlines in the page. `make workers`
makes just those (`make build` makes them too); the Workers' tests, tsc and
wrangler need them, so the deploy makes them before it runs wrangler.

The Store is switched off (owner, 2026-12-07: nothing is for sale, and Backseat
Driver is MIT now). Its section in index.org is tagged `:noexport:`, which
`site--views` in `site.el` skips, so the section, its tab (`site--tabs`), its
pages and its sitemap rows are off the site, and `src/app.ts` gives a view whose
sections weren't published no address. Its addresses (`/store/`, `/store/*`,
`/backseat-driver/`) redirect to `/inquiries/` with a 302 (`site-worker/_redirects`),
so turning it back on isn't blocked by browsers that remember a permanent redirect.
The license server, its database and Stripe stay up and cost nothing idle, so keys
already sold keep working. To sell again, remove the tag and those redirects. The
rest of this paragraph is how it works when it's on.
The Store (`/store/`, index.org's Store section) sells licenses: real Stripe,
real money (there is no sandbox). Each product is an
`<article class="product" id="product-<id>">` with its image
(`images/store/<id>.webp`, which zooms on a click; `data-share-image` names a
PNG or JPEG copy for link previews), its words in Org, and two mounts that
`src/store.ts` fills from their `data-*` attributes (product id, prices, volume
seats; they must match the Worker's): the buy form, and "Add seats to your
license", a link (so several products don't repeat a box down the page) that
opens a card which shows a key's seats and recent installs and adds seats. Below the products, "Lost your key?" emails an address every key
on file for it (each license's newest unrevoked key; the answer never says
whether there were any, and goes out before the lookup, so its timing can't
either; per address one email per 30 seconds and 5 a day, and
40 a day in all, keeping most of Resend's free 100 a day for key emails).
Recovery, which sends email, passes a Turnstile check (the "adamschaefers
store" widget, adamschaefers.com only), rendered only once "Lost your key?"
is opened. Buying and adding seats don't (owner, 2026-10-11): they only make
a Stripe Checkout page, which has Stripe's own CAPTCHA and card-testing
defenses, and adding seats needs a signed key. The server takes requests
from the site's origin only, so locally the store shows but can't buy.
`src/store.ts` renders the check with `loadTurnstile` from
`src/contact.ts` (Turnstile's script must be on the page once), and shares its
"sent" card. A Cloudflare rate-limit rule on
the zone allows 5 `POST /v1/checkout` or `/v1/recover` per IP per 10 seconds,
and the Worker's own limit 20 a minute per IP on every site route.
Bot Fight Mode stays off: on the free plan it can't be skipped, and it would
challenge Stripe's webhooks, the plugin's key check and the contact form. A
product's own address (`/store/backseat-driver/`, `PAGES` in `src/app.ts`;
the old `/backseat-driver/` still leads there) shows the store at that
product. Stripe returns buyers to `/#license/<checkout id>` (the
one view left on a hash: private, so no page), where
the key is shown (copy, print) and said to be emailed, for a week after the
purchase: the address lives on in browser history, so after that the page
points to the email and "Lost your key?"; printing it prints just the key.
The store's admin link goes to the license server's `/admin`.

`license-worker/` is that server: a Cloudflare Worker at
licenses.adamschaefers.com with its D1 database (`adamschaefers-licenses`).
It sells several products under one buy-once, lifetime model: they are
`src/products.ts`, and each product's two Stripe prices (per seat, and per
seat once a license has `volumeSeats`) are `PRICES` in `wrangler.jsonc`. It
makes Stripe Checkouts, issues a key when Stripe says paid (webhook, or the
thank-you page asking first), signs it (`<prefix>.<payload>.<signature>`,
Backseat Driver's format, which its app checks offline against the public key
it ships; `BSD1.` for Backseat Driver),
emails it through Resend from licenses@adamschaefers.com (send only: the email
says not to reply and links the contact form; no colors, so dark mode reads
it), emails the owner (adam.schaefers@icloud.com) of each sale, and revokes the
key on a full refund or a lost chargeback. A paid Checkout that can't become a
key emails the owner too. Licenses are lifetime, one key per purchase covering
its seats; adding seats issues one new key for the new total in the same
family, and the old keys keep working. A family is the license: it stands
while any of its keys does, so refunding only an add-on never withdraws it.
Every product signs with its own key (its `signing` in `src/products.ts`:
a secret `SIGNING_KEY_<PRODUCT>` and kid), never another's: the signature
doesn't cover the prefix, so a product signed with `live-1` (Backseat
Driver's, `SIGNING_KEY`) could have its keys relabelled `BSD1.` and pass in
shipped copies. Apps check a key at `GET /v1/products/<product>/keys/<id>`
(rate limited) with an anonymous install id; the unscoped `/v1/keys/<id>` and
`/v1/public-keys` stay Backseat Driver's only, as its shipped copies and its
release script (which checks every key listed there) expect; the server
keeps at most max(50, 3 × seats) installs per license and counts those seen in 14 days. Seats are on the honor system and nothing is
ever locked. Installs can't tell people from machines, so nothing is said
until installs are more than twice the seats and 5 over for two weeks running;
then the check answers `outgrown: true`, the app shows everyone using the
license a small note asking for more seats (owner, 2026-10-11), and the buyer
gets one polite email, at most every 90 days. `/admin` (behind Cloudflare Access,
adam.schaefers@icloud.com) lists every license of every product (each one's
totals, a filter) and email, and withdraws,
restores (whole licenses), resends and issues by hand. Its per-request logs are
off (no IP addresses kept). Secrets are Worker secrets only (`wrangler secret
put`, listed in `wrangler.jsonc`), never in the repo, and no copy is kept: a
lost or leaked one is made again at its source (`.claude/rules/cicd.md`,
Credentials, says where). The signing keys (one per product) are the
exception, since their public halves ship in the apps: each is backed up as
the GitHub secret of the same name in the `production` environment, which the
`signing-key.yml` button checks and restores; never in a repository. A
database change is a new
file in `license-worker/migrations/`, run once on the database by hand
(`npx wrangler d1 execute adamschaefers-licenses --remote --file ...`) before
the merge that needs it, since CI doesn't apply migrations, and `schema.sql`
kept as the whole. `make licenses-test` runs its tests offline (Node's SQLite
stands in for D1; Stripe, Resend and Access are faked); there is no sandbox,
so a change is tested there, and CI deploys it when the pull request merges.

Caching (audited 2026-10-10): no cache may ever keep anything personal. The
site's files are the same for everyone; everything personal (a key's seats,
the thank-you page's key, recovery, `/admin`) is fetched by the browser from
the license server, every answer of which says `Cache-Control: no-store`
(`uncached` in `src/index.ts` adds it to any that lack it, and a test holds
every route to it). Cloudflare never caches a Worker's own answers unless
Workers Cache (`"cache"` in its `wrangler.jsonc`) is switched on, which a test
keeps off for the license server (on, it would keep any answer without
no-store). The contact form takes POSTs only, which no cache keeps. The
thank-you page stays at `/#license/<checkout id>`: what follows `#` never
leaves the browser, so no server, cache or log sees it. Never point a Cache
Rule, `cf.cacheEverything` or the Cache API at the license or contact hosts.
The site (Workers Static Assets, above): its pages are revalidated on every
visit, only hashed files are kept long, and a picture or video that changes
gets a new name rather than replacing a file caches may hold.

The Inquiries (Contact) view's form is mounted by `src/contact.ts`, the module
that began as `js/contact.js` in ../enchant.games (here TypeScript, its
markup Tailwind's). It posts to `contact-worker/`, a
Cloudflare Worker (`adamschaefers-contact`) at contact-api.adamschaefers.com.
It checks Turnstile and emails the message to adam.schaefers@icloud.com
through Email Routing, with Reply-To set to the sender. The sender's email
is required, so every form that posts here needs an `email` field.

The Worker and its Turnstile widget ("adamschaefers contact form") serve this
site alone. Until 2026-10-12 the enchant.games Press page posted here too; it
has its own Worker and widget now. Cloudflare's free tier counts requests, not
Workers, so each site keeps its own.

CI deploys it when a merge changes `contact-worker/`. Its Turnstile secret is
a Worker secret (`wrangler secret put TURNSTILE_SECRET`), not in the repo.

Checks and where they run (owner, 2026-10-11: no slow suites on this old
machine when CI already runs them). `make check` is CI's required check
(`.claude/rules/cicd.md`): the build (without the drafts), every link, no
draft, the types, the Workers' tests and the workflows' rules, in seconds, so
running it before shipping is cheap. A headless-browser look is worth it after changing `src/` or the styles
(`site.css`, or a template's classes), not after editing words. In
../backseat-driver, don't run its whole suite locally (`npm run check`,
`npm test`): its pull requests' required `check` runs it on GitHub. Run there
only the tests of what you changed and its quick checks; the exceptions (CI
down, a CI failure the logs can't explain, a change to its test kit, or the
owner asks) are in its CLAUDE.md.

`make run` (`scripts/dev.ts`) builds and serves `public/` the way the site does
(wrangler's local Workers Static Assets, so `404.html` and the headers too) at
http://localhost:8000 (`PORT=` to change it; `npm ci` once first), and keeps it
built: a save under `content/`, `src/`, `static/` or in `site.el` reruns only
the steps it needs (an Org file: the export and dist; `src/` or `site.el`: the
script and styles first; the export in an Emacs it keeps running, `site-build-loop`,
each build starting afresh all the same, so a save shows in about two seconds),
and once wrangler serves the result every open page
reloads, over a WebSocket (`/__dev`) whose script the dev server adds to the
pages it answers; it is never in `build/` or `public/`, so never on the site.
A failed build shows its error over the page. `scripts/dist.sh` updates
`public/` in place (wrangler stops watching a folder that is deleted), so a
`make build` elsewhere shows too. Videos come from the media domain, so they
play locally too. It always shows the drafts (above), whatever `DRAFTS` says.

The GitHub profile page (github.com/a-schaefers, the README of
../a-schaefers) is written from `content/index.org` by `scripts/github-profile.ts`,
so it says what the site says, with a code link on every project that has one.
Never edit that README by hand. Its repository's workflow
(`.github/workflows/sync.yml` there) runs the script on this one's `master` once
a day, or at once with `gh workflow run sync.yml -R a-schaefers/a-schaefers`.

Secrets: those the Workers use are Worker secrets (Cloudflare), with no copy
kept: a lost or leaked one is made again, not restored (`.claude/rules/cicd.md`,
Credentials, says where each comes from). The exception is a product's signing
key, whose public half ships in its app: its backup is a GitHub secret in the
`production` environment (`signing-key.yml`). The deploy's one credential, a
Cloudflare token scoped to deploying these three Workers, is the GitHub secret
`CLOUDFLARE_API_TOKEN` in the `production` environment and nowhere else: a lost
one is replaced, not restored (`.claude/rules/cicd.md` has its policy).
Terraform's two are
repository secrets only `terraform.yml` reads, blanked on every pull request
(`terraform/README.md`). Never one in this repository.

`master` takes no direct push (2026-10-11): commit on a branch (or in a
worktree) and run `scripts/ship.sh`, which opens the pull request and arms
auto-merge; it merges once `check` is green, and the merge deploys.

Adam's writing (drawn from the whole ../enchant.games journal, live, disabled
and retired, and his own revisions in its history; 2026-10-14). An edit of a
post moves it toward this voice, never away from it.
The voice: first person, plain and earnest, talking to the reader ("you",
"friend"), wry at times ("just sayin'", "If you made it this far through my
insufferable writing, you're probably already, one of us."). In the book, a wry
aside aimed at a named person is out (owner, 2026-11-06, who cut "Good grief."
after Amodei's "literally moved to tears"): answer his argument, never his
feeling.
He says what he believes, lays out why, then lands it in a short line. Weight
comes from short lines: one-sentence paragraphs, runs of parallel ones ("We
need less software engineers. / We need more software artisans."; "Because I
am somebody who..."), questions put to the reader. A piece ends on a kicker,
often bold or quoted ("It's about ownership of understanding."), which he
reworks until it's tight. He quotes and links a lot: Chesterton above all,
Aquinas, Pieper, Shakespeare, Scripture, Dijkstra, Knuth, Michael Jordan; the
good, the beautiful and the true. He carries programming into life (stress
tests, the Unix philosophy, borrow now pay later, NPCs,
`s/basketball/art of programming/g`). His words: craft, artisan, integrity,
ownership, soul, love of the game, mid, slop, grok, touch grass, sacred cows
(not "I reckon": archaic, he says, 2026-10-22). No drama ("a reckoning"): a
post that changes his mind accounts for it plainly, with integrity. Headings are short phrases or claims, some wry ("And you tolerate
it", "Coming clean"). Faith and philosophy are his, not decoration: keep them. His faith (owner,
2026-11-05) is ecumenical high-church catholicism: the one catholic Church he
finds across the Roman Catholic, Orthodox, Presbyterian, Lutheran and Anglican
traditions. He remains a Roman Catholic for now, takes a more Orthodox view in
general, and lets it correct Roman overreach in theology without leaving. He
calls the position conservative eclectic ecumenism.
Writing that speaks for his faith speaks for that, not for every claim of
Rome's; his platform Mere Catholicity (`../merecatholicity.com`, its
`content/` pages, and its `book/`, a book of his) sets it out; any of it may
be drawn on, and quoted where it's relevant, though the book here rarely needs to.
His own revisions show the editing he wants: split run-ons; cut gratuitous
profanity ("too much shit") and anything advertisey; vary a word he's leaned
on ("gamers" to "players"); a comma or a spaced hyphen ( - ), not an em dash;
sharpen the last line; retire what doesn't hold up ("not up to standards",
"aged like milk"). Quality over volume. Rhythm (owner, 2026-11-06): short lines for verdicts
and turns, and longer sentences, joined by commas or "and", for walking the
reader through an example, as McCabe does. A run of short sentences all the way
through reads as a drum.
His posts never use a semicolon, a colon (except inside a
quotation, a title or a citation, owner, 2026-10-23), a long dash (em or en) or a curly quote
(straight " and ' only, owner, 2026-10-21):
simple sentences, joined by commas when they join at all. These rules are for his
own sentences, never for what he quotes (owner, 2026-11-06): a quotation keeps
its source's words and punctuation, semicolons and dashes included (only curly
quotes become straight), and is never cut short or chosen to dodge them. His mind is
Aristotelian: Aristotle is The Philosopher and Aquinas the authority, and a
question of philosophy put in a post goes through them. As a lens, not a
name to drop: name them (or Chesterton) only for a quote that earns its place,
applied straight to the case at hand. Chat logs and notes he hands over are
raw ideas, not text to keep: write them in his voice, sharpened, and summarize
other people's views generally (no who-said-what, no play-by-play of when).
His first drafts run sentences together with commas, hedge ("I think",
"arguably in my opinion I'd say"), and leave typos, uneven names and capitals
(KISS, Libera) and bare URLs. A pass fixes those, checks every fact, date and
link against its source (GitHub's API, the page cited), puts each link on the
words it's about (a phrase or a title, never a lone "said" or "here") and links
each source once (later mentions name it, quote it or pass it by), and gives a long post a few headings and an order that
reads; it keeps his words, opinions, humor and sign-off, adds no claims and
no polish he wouldn't write, and tells him what changed in substance (a fact
corrected, a passage cut or moved) rather than slipping it in.

No ceremonial AI-speak, ever (owner, 2026-11-05): don't write it, and find and
cut it in every pass. It is language that performs a virtue of good writing
(fairness, honesty, rigor, depth, punch) instead of doing the work. It adds no
claim, evidence or reasoning, and only tells the reader how to feel about the
argument or where it is going. The test: delete the passage in your head. It
is ceremonial only if the argument and the facts survive intact. If deleting
it loses a claim, a concession of substance, a step of logic, a source or a
transition the reader needs, keep it, though its ceremonial wrapper may still
go. The kinds:
1. Rating: grading an objection or source before answering it ("and it's a
   good one", "That reply is honest", "It's a serious position").
2. Performed credit: applauding an opponent instead of simply conceding ("to
   his credit", "In fairness", "which is more than most would").
3. Performed honesty: announcing candor, debt or courage ("I owe it a straight
   answer", "you're owed the split", "with my eyes open").
4. Reflex contrast: "not X, but Y" where nobody claimed X, or where the shape
   repeats one used nearby ("That's an answer, not a proof", "a bet, not a
   result").
5. Pointing: telling the reader to attend instead of giving them something
   worth attending to ("Notice", "Look at", "But look at", "Read that twice",
   "Hold that thought").
6. Stingers: short closing lines that restate the paragraph, or supply a
   cadence instead of a new thought ("That's the whole problem.", "No faith
   required.").
7. Ventriloquism: saying how an absent or dead thinker would react, with no
   argument or quotation to back it ("Van Til would smile", "Aquinas wouldn't
   sneer").
8. Fake dialogue: asking a question no real reader would ask, then answering
   it at once ("Is that dodging?", "Which road did I take?").
9. Stage directions: announcing movement through the text ("Start with the
   things we make.", "So back to Amodei.").
10. Metaphor on autopilot: extending or repeating a figure after it has
    stopped adding meaning ("on his books", "the bill", "the road").
11. Authority garnish: a quotation or citation decorating a point already
    made, above all fragments stitched together until the author's own voice
    disappears.
12. Book-talk (owner, 2026-11-06): any sentence whose subject is the text
    itself, the book, a part, a chapter or the argument's plan. That covers
    what a chapter does or doesn't do, what comes next or came before,
    which rung it's on, which reply is answered where, where a thinker
    stops, and "There are three charges in that." It is allowed in only
    two places: "What if I stop here?" (the ladder and the stopping-points
    table) and Appendix A's opening table. The preface (owner, 2026-11-06)
    is only how the book was made, before the Prologue (owner, 2026-11-06): the help from Claude, said
    plainly; his question (if Aristotle is right about the mind, how does
    a language model actually work?) and how the answer is made (one
    argument, Aristotle and Aquinas taught McCabe's way, Wittgenstein's
    care with words, Van Til's reminder that nobody reasons from nowhere)
    with his part in the editing; and why it's in the public domain. No promises, no disclaimers, no claim anywhere to be
    first. This overrules
    the earlier briefs' hand-off and dependency rules and their "a hand-off
    may stay if it's a claim" exception.
    Everywhere else:
    - Convert before you cut. A sentence that carries a real dependency is
      restated as a claim about the argument or the world, not the book.
      "Nothing in this chapter needs Ross" becomes "You can grant all of this
      and still be a materialist." "This holds whether the mind is matter or
      not" is already a claim about the world, and it stays.
    - Open a part or chapter with a case, McCabe's way: an example, an
      object, a question a real reader would ask, or the quotation that sets
      the problem. Never with what it will do.
    - End on the thought, not on a pointer. If a question stays open, end on
      the question itself.
    - Cross-references: keep only the ones a reader needs to find something,
      in the notes, as "see chapter 7." Don't say where something will be
      answered. Answer it, or trust the reader to read on.
    - Where a thinker stops is said once, in the stopping-points table. In a
      chapter it gets a single clause, and only where it prevents a
      misreading.
    The argument may be deductive, but the prose is inductive: the case
    first, and the point once the reader has seen it. The test is to read
    the first and last paragraph of every chapter and report any that
    describe the book instead of the world, with a rewrite. It runs with the
    crouch audit, since the crouch hedges a claim and book-talk narrates it,
    and the two come from the same place. The count outside the allowed
    places is zero.
Never flagged: a contrast that corrects something a real opponent actually
claims; a concession that changes what the argument can claim; a confession
that reports a specific fact, cost or failure; a quotation that supplies the
premise, the evidence or the thing analyzed; a short line that delivers a new
claim, image or turn; concrete, rude, funny, first-person writing with real
objects in it (plainness and strong style are not the problem); anything just
because it sounds like AI (judge what a passage does, not who might have
written it). This is how his voice above reads: his short lines and kickers
land a new thought, not a restatement; his questions are ones a reader would
really put; his quotations earn their place by carrying the argument. Some
patterns are fine alone and ceremonial in bulk, so an audit counts them across
the whole piece and names the instances worth keeping. An audit reports each
finding with its place (chapter and section), the exact quote, its kind, why
it does no work (one line), the fix (cut it, or a rewrite that uses only the
ideas and facts already in the passage) and a confidence (high, medium, low);
it adds no facts, arguments or new flourishes, keeps a close call and marks it
low, and ends with the five most overused patterns and what to prune first.

The rest of the owner's rules against slop and AI-isms (owner, 2026-12-16) live in
`.claude/rules/writing.md`, which Claude Code loads with this file: the four tests,
cut first, the machine fingerprints, table stakes and sentence shape. Read it before
writing anything here. Where it and this file differ, this file wins.

No crouching (owner, 2026-11-05). The book argues for conclusions Adam holds:
the machine has no mind and never will, its meaning is ours on loan, and the
mind is made by God. A fair fight is how he gets there. Fairness means stating
the other man's view so he would sign it, then answering it. It does not mean
treating the view as equally likely once it has been answered, hedging the
verdict, or matching every charge against an opponent with a charge against
himself to look even. The method (meet the opponent on his own ground, close
the exits, retorsion last) is how to reach the reader, not a reason to leave
the verdict open: Aristotle reasons from the other side's opinions and still
demonstrates, and McCabe and Chesterton are fair and never neutral. The
standard is Adam's own best lines, which take a position and take the heat:
"Humans are going to become NPCs.", "The machine is intelligent the way urine
is healthy.", "If it were a mind, that would be a slave trade.", "Leisure
without worship isn't leisure. It's unemployment with a stipend."
The crouch is any passage whose job is to lower the writer's exposure rather
than to make the argument. The test: delete the hedge in your head. If the
claim is still true without it, the hedge was fear, and it goes. If deleting it
makes the claim false or larger than the argument earned, it stays, said once.
The kinds:
1. Unforced concession: conceding what no opponent has demanded ("I don't
   claim to have closed the question", "I can't show them that a fact with
   nothing behind it is impossible").
2. Repeated scope disclaimer: saying again what "What if I stop here?"
   already said the book doesn't prove ("no proof of God", "which this book states and doesn't
   defend", "it's a sketch and no proof"). The book says once, at "What if I
   stop here?", what it claims and what it doesn't; after that it
   argues as if it meant it.
3. Ending on retreat: a chapter whose last paragraph is a concession, a
   hand-off or a list of open questions. Concede in the middle, conclude at
   the end.
4. The menu: options laid out with no verdict ("Most of the answers on offer
   give something up, and the ones that claim to keep both are still fought
   over"). State the options, then say which is right and why, or which bill
   nobody can pay.
5. Deference: bowing to the experts instead of arguing ("among people who
   know it better than I do"). Adam is a hobbyist and says so once, then argues
   like a man who has read the texts.
6. The symmetry reflex: a charge against his own side after every charge
   against the opponent, to seem even. A stopping place of his own is admitted
   once, where the argument needs it, not as a ritual.
7. Softened verdict: "I take it that", "I'd call it", "I lean", "I think" in
   front of a conclusion the argument has earned. Say it.
8. Objection stacking: answering five objections where one matters, or
   objections nobody in the room would raise. The main text answers the
   objection the real reader has; the rest go to the notes, Appendix A, or out.
9. Pulled punches: declining to call a position absurd when he thinks it is
   and has shown why ("the functionalist has to say the stadium hurts. Some do
   say it." should end with what Adam thinks of that).
10. The rungs as a shield: repeating "you can get off here" until a
    conviction reads as a buffet. The ladder is a courtesy to the reader,
    stated once, at "What if I stop here?". It is not the thesis.
Never flagged: a concession that changes what the argument can claim; an
opponent's view stated at its strongest before it is answered; marking where
reason ends and faith begins (a position, not a hedge); a note saying a source
was read secondhand (that honesty stays, though repeats can be consolidated);
a real open question the book hasn't answered, said once. The AI-speak rules
still apply: performed honesty announces candor, the crouch performs fairness,
and both go. An audit for the crouch (defined in `crouch-audit.md`, in the
book's working folder below) is run by an agent that hasn't seen the drafting, finds and reports and fixes nothing: each
finding with its place, the exact quote, its kind (1 to 10), what it costs the
argument, the fix (cut it, move it, or state the verdict the passage already
earned, in his words, with no new argument) and a confidence; then the
chapter endings (verdict, concession, hand-off or list, counted), the register
of disclaimers (which one stays, which repeat), the menus, the pulled punches,
the five worst passages, the three chapters that most need to end on their
conclusion, and one paragraph of what the book believes as he would say it to
a hostile room, drawn only from positions the book already takes. It audits
the main text and endings closely, the notes only for repeated secondhand
admissions, and Appendix A for pulled punches and menus but not for stacking
(the objections belong there). It doesn't flag fair statements of opposing
views, markers of where faith begins, humor, or anything for sounding like AI.

The book: sources, synthesis and hygiene (Brief 4, 2026-11-05). Machines of
Borrowed Grace is a Thomist synthesis, and says so. Aristotle, Aquinas and
Ross supply the arguments; Wittgenstein supplies the method (grammar, and the
hygiene below); McCabe the voice and the way of teaching; Van Til and Bahnsen
the register of Part III only; Monk is context, never an argument. The book
says where each stops: Wittgenstein at grammar (no theses about the intellect,
and he'd refuse the third movement), McCabe at the linguistic animal and the
negative sense of "immaterial", Ross at determinacy (nothing on how a mind
does it, nothing on God); the conclusions are Aquinas's. McCabe's method (2026-11-06,
`style/mccabe-method.md` in the book's working folder) is taught by manner and
never by his name: each concept comes picture first (an ordinary picture, what
Aquinas means in plain words, where the picture misleads, the precise
statement), in McCabe's order, the author explaining and the authority
confirming after, and every concept needs its "where it misleads" step. Each
chapter carries one running example from the reader's world (the register, the
acorn, the paw, the code reviewer). Titles say plainly what's under them:
chapters are a reader's question or a short claim, and the appendices, which
are reference, are plain nouns ("Six replies to Ross", "How we know
mathematics", "Evolution and the mind"). The line under the post's title goes
on the PDF's title page. Part I is one
argument in three movements (grammar, life, determinacy, the retorsion last)
and reads as the expansion of one paragraph, the spine (`spine.md`): every
chapter maps to a sentence of it (`spine-map.md`) or goes. The ladder of four
rungs serves the same argument (performance is no evidence of understanding;
no program is a mind; nothing material thinks in a form; God makes the mind),
and a chapter names its rung at most once, only where the reader needs it.

No winning by weight: one argument, each authority one job in the main text,
at most three named thinkers doing argumentative work in a chapter, every
other name in the notes (where the full apparatus is welcome); each opponent
stated so its holder would say "yes, that's my view"; convergence claims point
at the passages and say where the thinkers differ; the primary source read
wherever it can be had, and the secondhand admission kept where it can't.

Hygiene: one sense per key term, defined at first use and kept in
`glossary.md`; each major claim's kind evident (empirical, grammatical,
metaphysical, theological); the machine-verb convention stated once (the model
"writes" and "answers" the way a thermostat "wants" the room at 68, words lent
to it), with no unmarked "knows", "thinks" or "decided" after it; every picture
(the puppet, the sieve, the mirror, the urine, the man with the pencil, the shipbuilder,
lion, the magic show) states its limit; "it makes no sense to say" kept apart
from "it is false that"; no ambiguous it, this or that; "immaterial" never a
ghostly stuff; no God-sentence making God a cause among causes. A technical
term (species, phantasm, agent intellect, incompossible, analogy, form of
life, criterion) is used in the open where it names the thing more exactly:
introduced once, said plainly, then used without apology, the passage framed
(the plain point, the technical version, what it comes to). Each movement
opens with what it can't do alone and closes on its conclusion; a hand-off,
where one is needed, must itself be a claim (what was shown, what wasn't, and
the gap), and comes before the verdict, not instead of it. The book says once
(at "What if I stop here?", and in a chapter only where the
concession changes what that chapter can claim) what it can't close; everywhere
else it argues as if it meant it (no crouching, above). "That's the next
chapter." alone is a stage direction: the ceremonial audit above binds every
rewritten chapter, and where the two seem to conflict its deletion test decides.

Where the work lives: privately, in `~/repos/library-private/machines-of-borrowed-grace/`,
never in this public repository, since it quotes copyrighted books. There are
the briefs (`synthesis-brief.md`, Brief 4, wins over `strengthening-brief.md`
and `gaps-brief.md`), `source-index.md`, `lens-passages.md`, `mccabe-style.md`,
`novelty.md`, `spine.md`, `spine-map.md`, `glossary.md`, `claim-map.md`,
`crouch-audit.md` (the crouch and its audit, run on the draft before
Checkpoint 1 and again on the finished book as the last pass, each report in
`audits/`), and
`brief-overrides.md` (each place the work departs from a brief, and why, for
the author at each checkpoint). The library is the rest of
`~/repos/library-private` (`mccabe-and-wittgenstein/` holds McCabe, Wittgenstein
and Monk; an OCR'd sentence is checked against its context or a second source
before it's quoted, and otherwise paraphrased with its page). Quotation stays
short (a sentence or less from a passage, attributed) and exact: the
source's words and punctuation as printed, semicolons and dashes included,
checked against the source itself, never reworded, re-punctuated or cut to
fit the house style. McCabe's way of
explaining is learned, never his sentences. The orchestrator (Opus 5.5) writes
every line of the book itself; fresh Opus 5.5 subagents, high effort, do the
reading, the verification and the audits, so the writer never grades its own
chapters (owner, 2026-11-06: Opus 5.5 high for everything, never Fable).
Checkpoints: no prose beyond the sample until the author approves the spine
(Checkpoint 1: the spine, the spine map, where each thinker stops, the
glossary, the claim map, the title) and then the voice (Checkpoint 2: the new
first chapter and the recast "AGI doesn't matter"); Adam waived both for the
Brief 4 run of 2026-11-05, which goes through every phase and brings him the
checkpoints' work with the finished draft. The spine says what the
argument is and the crouch audit's hostile-room paragraph says what Adam
believes: the two must be the same argument in two registers, and the book
should sound like the second.
