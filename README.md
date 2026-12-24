# aisle-order

Shopping list that sorts itself into the order you walk round Aldi. Unofficial.

- Add items in any order, or paste a whole list. Quantities like `2x milk` work.
- Items are grouped by shop section, in walking order, and ticked off as you go.
- Save the dinners you cook once, tick a few each week, and the ingredients go on the list. Shared ingredients are added up, and anything you already had last time starts unticked.
- The layout can be changed to match your store. It also offers to update itself if you tick things off in a different order.
- Move an item to another section once and it stays there.
- Installs to the home screen and works with no signal.

## Running it

It's plain HTML, CSS and JavaScript with no build step.

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Run the tests with `npm test`.

To host it on GitHub Pages: **Settings > Pages > Deploy from a branch > main, / (root)**.

## Where things are

| File | What it does |
| --- | --- |
| `sorter.js` | Section names, the grocery word list, the sorting rules, adding up ingredients and the starter dinners |
| `app.js` | The list, dinners, shop layout and saving |
| `sw.js` | Offline support and updates |
| `test/` | Checks that common groceries land in the right section |

To change the starter dinners, edit `STARTERS` in `sorter.js`. It's one dinner a line, like `Fajitas: chicken, 2 peppers, wraps`, which is also the format **Copy all dinners** gives you and **Add a dinner** accepts.

When you change `style.css`, `sorter.js` or `app.js`, raise the `?v=` number on all three in `index.html`, so a phone never mixes an old file with a new one.

To teach it a new grocery, add the word to the right section of `WORDS` in `sorter.js`.

## Good to know

- **On an iPhone, use it from the Home Screen.** It keeps its own list there, and Safari can delete a website's saved data if you don't visit for a week.
- **Updates arrive by themselves.** It looks for a new version whenever it's opened and switches to it. If you're already in the middle of something, it asks first. The version date is at the bottom of **Shop layout**.
- Lists and dinners are saved on one device, in the browser. They don't sync, and clearing site data deletes them.
- Aldi doesn't publish its store layouts. The defaults come from company statements and press descriptions, and sections marked "Best guess" are estimates.
- Not made by or connected with Aldi.

The Archivo font is used under the SIL Open Font License (`fonts/OFL.txt`).
