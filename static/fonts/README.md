The site's fonts come from npm packages (`package.json` pins them; Dependabot
bumps them): `site-fonts` in `site.el` names each and the build publishes it
under a hashed name in `fonts/` on the site, kept by browsers for good, so a
new version is a new name. `site.css`'s `@font-face` rules name them.

`Hanken Grotesk`, the text's typeface, is Fontsource's package of the variable
font, upright and italic, Latin only. The upright one is preloaded with each
page. © The Hanken Grotesk Project Authors, under the
[SIL Open Font License 1.1](https://openfontlicense.org).

`Belleza`, the typeface of the name and the page titles, is Fontsource's
package too (one weight, Latin only), under the same license.

`Fira Code`, for code, is [firacode](https://github.com/tonsky/FiraCode), the
font project's own release: `FiraCode-VF.woff2`, the variable font, every
weight and glyph in one file. © The Fira Code Project Authors, under the same
license.

The flag font, `TwemojiCountryFlags.woff2`, is from
[country-flag-emoji-polyfill](https://github.com/talkjs/country-flag-emoji-polyfill).
Windows has no flag emoji (it shows 🇬🇷 as "GR"), so `site.css`'s `@font-face`
uses this font for flag characters only; browsers download it only when a flag
is on screen. The flag art is [Twemoji](https://github.com/twitter/twemoji),
© Twitter, used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
