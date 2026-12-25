# spulenwerk.github.io

The website of [Spulenwerk](https://github.com/spulenwerk/spulenwerk), at https://spulenwerk.github.io.

```sh
pnpm install
pnpm build      # writes dist/
```

| File | What is in it |
| --- | --- |
| `texte.mjs` | All texts, English and German |
| `vorlage.html` | The page, used for both languages |
| `station.html`, `station.css` | Build guide for the spool station, with the installer ([ESP Web Tools](https://esphome.github.io/esp-web-tools/)) |
| `station/` | Firmware the installer writes. Comes from `station/` in the main repository: run `./beilegen.sh` there and copy the parts |
| `stil.css`, `spule.js` | Look, and the spool that empties while you scroll |

The site loads nothing from other servers. A push to `main` publishes it.

Bugs and ideas for the app itself belong in [the main repository](https://github.com/spulenwerk/spulenwerk/issues).
