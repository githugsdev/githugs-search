# githugs search

A small search page you can run yourself. It's live at [githugs.xyz](https://githugs.xyz).

It's one Cloudflare Worker and some plain HTML, CSS, and JavaScript. There's nothing to build. Results come from the [Brave Search API](https://brave.com/search/api/).

## What it does

- Searches the web and shows pictures next to results that have one
- Light and dark mode
- Settings for text size, safe search, and new tabs
- A radio that keeps playing while you search and pops out into its own little window in Chrome and Edge

Your settings stay in your browser. The Worker saves what time each search happened and if it asked Brave, so I know what I owe. It never saves the words or who asked. It keeps results for an hour so the same search doesn't count twice. `public/js/count.js` counts visits on githugs.xyz and does nothing on your copy.

## Make your own

You need a free [Cloudflare](https://dash.cloudflare.com/sign-up) account, [Node](https://nodejs.org), and a [Brave Search API](https://brave.com/search/api/) key on the Search plan. Brave asks for a card and gives you $5 of free credit every month.

1. Fork this repo and clone your fork.
2. Open `wrangler.jsonc`. Take out the `routes` line or put your own domain in it. Take out `d1_databases` too. To keep your own count, make a [D1 database](https://developers.cloudflare.com/d1/get-started/), put its name and id there, and run `searches.sql` on it.
3. Put it live:

```
npx wrangler deploy
```

4. Add your key. It asks you to paste it:

```
npx wrangler secret put BRAVE_KEY
```

## Run it on your computer

Copy `.dev.vars.example` to `.dev.vars` and put your key in it. Git ignores that file so your key stays with you.

```
npx wrangler dev
```

## Use it as your search engine

Add this in your browser's search engine settings with your own address:

```
https://githugs.xyz/?q=%s
```

## Where everything is

| File | What's in it |
| --- | --- |
| `src/worker.js` | Talks to Brave. The daily limit is at the top. |
| `searches.sql` | The table for the times |
| `public/index.html` | The page |
| `public/about.html` | How it works and what happens to a search. Make it true for yours if you change things. |
| `public/style.css` | Colors are at the top |
| `public/js/app.js` | Searching and results |
| `public/js/stations.js` | The radio stations |
| `public/js/music.js` | The player |
| `public/js/settings.js` | The settings box and the light switch |
| `public/js/look.js` | Saves settings and sets the colors before the page shows |

## Things to change

- **Colors:** the variables at the top of `public/style.css`
- **Stations:** `public/js/stations.js`. A new audio station also goes in `MUSIC` in `src/worker.js`.
- **Searches a day:** `DAILY_LIMIT` in `src/worker.js`. It's 100 now and Brave's free credit covers about 1,000 a month, so change it to 30 if you never want to pay. After the limit the page opens Brave Search so it still works.
- **Name, fork link, and donate button:** `public/index.html`, `public/about.html`, and `public/opensearch.xml`. Please swap my Ko-fi for yours.

## Help make it better

Fork it and send a pull request. [CONTRIBUTING.md](CONTRIBUTING.md) has the short version of how I like things. If you find a bug or have an idea then open an issue.

If you like it you can [support me on Ko-fi](https://ko-fi.com/githugs).

## Credits

- Radio from [Code Radio](https://coderadio.freecodecamp.org), [laut.fm](https://laut.fm/lofi), [Rainwave](https://rainwave.cc), and [Nightride FM](https://nightride.fm)
- Icons are [Phosphor](https://phosphoricons.com) (MIT, in `public/LICENSE-phosphor.txt`)
- Fonts are Atkinson Hyperlegible Next and Bricolage Grotesque (SIL Open Font License, in `public/fonts`)

## License

[MIT](LICENSE). Take it and make it yours.
