# githugs search

My own search page at githugs.xyz. A Cloudflare Worker that asks Brave for the results.

## Put it live

1. `npx wrangler deploy`
2. `npx wrangler secret put BRAVE_KEY` and paste the key.

## Use it in a browser

Add a search engine with this address and make it the default:

```
https://githugs.xyz/?q=%s
```

## The daily limit

Brave gives $5 of free credit a month and that's about 1,000 searches. Dig and Nest use the same credit. `A_DAY` in `worker.js` is how many this page can use in a day. After that it opens Brave Search so it never stops working.

It counts how many searches happen. It never saves what they were.

## Music

The stations are at the top of `public/music.js`. They come from [Nightride FM](https://nightride.fm) and [Code Radio](https://coderadio.freecodecamp.org). A new station also has to go in the `media-src` line in `worker.js`.

## Fonts and icons

Atkinson Hyperlegible Next and Bricolage Grotesque. Both free under the SIL Open Font License. Icons are Phosphor (MIT).
