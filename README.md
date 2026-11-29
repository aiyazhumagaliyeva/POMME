# POMME

A small focus timer with a to-do list and a hand-drawn apple that cheers you on.
Illustrations and design by Aiya Zhumagaliyeva — [aiyazhumagaliyeva.com](https://aiyazhumagaliyeva.com)

## Use it

Open `index.html` in a browser. No install, no build step.

## Put it online with GitHub Pages

1. Create a new repository on GitHub and upload everything in this folder (`index.html`, `style.css`, `app.js`, `assets/`).
2. In the repo go to **Settings → Pages**.
3. Under **Source**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. After a minute your app is live at `https://<your-username>.github.io/<repo-name>/`.

## Where tasks are saved

- **By default:** in each person's own browser (localStorage). Every visitor has their own private list. It stays until they clear their browser data.
- **Optional, in Chrome or Edge:** open **About → Keep tasks in a file** and pick or create a `tasks.json` file. The app then reads and writes that file on your computer, and finds it again next time (you may be asked to allow access once per visit).

`tasks.json` looks like this:

```json
{
  "todos": [
    { "t": "Start CMU letter", "d": false },
    { "t": "Test", "d": true }
  ],
  "dur": 60,
  "worked": {}
}
```

`t` is the task text, `d` is whether it is done, `dur` is the session length in minutes.

## Files

```
index.html   page structure
style.css    all styling
app.js       timer, to-do list, apple states, saving
assets/      apple drawings, icons, paper texture
```
