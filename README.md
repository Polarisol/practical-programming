# Practical Programming by Dr. Tal Alon

A free, static website for students. It has topic pages with embedded YouTube videos, your written notes, links to your practice bots and an animated ASCII background. It works on laptops and phones.

## See it on your computer

Browsers won't load the content from a double-clicked file, so start a tiny local server:

```bash
cd path/to/this/folder
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Add or change a topic

All content lives in `content/`. You never need to edit the HTML or JavaScript.

1. Open `content/topics.json` and copy an existing topic block. Put a comma between blocks.
2. Edit the fields:

| Field      | What it is |
|------------|------------|
| `id`       | Short name with no spaces, used in the page address (`?id=...`) |
| `title`    | Topic name shown in the side list and on its page |
| `icon`     | A symbol or emoji for the topic, e.g. `☀`, `{ }`, `∑` |
| `blurb`    | One-line description |
| `videos`   | List of `{ "title": "...", "youtube": "<link or video ID>" }`. Add `"start": 90` to start at 1:30 |
| `material` | Path to a Markdown file inside `content/`, e.g. `"topics/my-topic.md"`. It can also be a list of files. Each text item shows a small picture of its topic before its title; the pictures are drawn in `js/row-pics.js`, keyed by file name (add one there for a new file, or it shows no picture) |
| `cheatsheet` | Path to a short Markdown cheat sheet inside `content/`: only the most important "you want this, write this" commands of the unit, one short example each. It is shown as the unit's second item, right after the bot, with a yellow Cheat tag, and stays closed until clicked. Its Hebrew version goes in `content/he/` like any other note |
| `bots`     | List of `{ "label": "...", "description": "...", "url": "https://..." }`. Each bot appears **at the top** of the topic as an animated robot. `description` is what the robot "says" in its speech bubble. |
| `quizzes`  | Path to a quiz file inside `content/`, e.g. `"quizzes/my-quiz.md"`, or a list of them. See **Write a quiz** below |
| `simulations` | List of `{ "title": "...", "type": "grid-path", "description": "..." }`. An interactive demo inside the page. `grid-path` is a 10 x 10 grid where students place a start, a goal and walls, and watch BFS, DFS or A* search. `digit-draw` is a 28 x 28 grid where students draw a digit with the mouse and a small neural network guesses it. `mc-pi` throws random darts at a square with a circle inside to estimate π. `deadline-risk` runs a small project many times, with random task lengths, and shows a histogram of finish days and the chance of making the deadline |
| `files`    | List of `{ "label": "...", "file": "files/my-code.zip" }` for files students download. Put the file in `content/files/`. On the unit's page, and on lesson pages, they are gathered in one **Files** item that opens a list of download links (in a lesson, one per unit). A bare path or a list of paths works too, and then the file name is the label |
| `links`    | List of `{ "label": "...", "url": "https://..." }`. A file in `assets/` works too, e.g. `"assets/worksheet.pdf"` |

3. Write your notes in `content/topics/<something>.md` using Markdown: `# Heading`, `**bold**`, `- lists`, tables and code blocks. Put images in `assets/` and reference them as `![description](assets/picture.png)`. Start each code block with its language (```` ```python ````, ```` ```sql ````, ```` ```bash ````, ```` ```css ````, ...) and the site colours it automatically; a block with no language, or ```` ```text ````, stays plain.

Any field can be left out, and its section won't appear on the page.

## Add a lesson

A lesson gathers items from several units onto one page. All lessons are listed under **Lessons** in the side list, in order (Lesson 1 first), and each has its own address (`?lesson=1`, `?lesson=2`, ...).

Add a block to the `lessons` list in `content/topics.json` (lessons are numbered in the order they appear there):

```json
{
  "title": "Lesson 1",
  "title_he": "שיעור 1",
  "blurb": "One line about the lesson",
  "items": [
    "installation",
    "topics/numpy_random_numbers.md",
    { "unit": "python-basics", "only": ["Study Bot", "10 minutes - Basic Python", "topics/python-basics.md"] }
  ]
}
```

Each entry in `items` is one of:

- a unit's `id`, for everything in that unit;
- a file (written material or a quiz), for just that item;
- `{ "unit": "...", "only": [...] }`, for some of a unit's items, named by their file or by their English title (a video's or bot's title).

Items appear exactly as on their unit's page, with the unit's name under each one, and the Hebrew version uses the same Hebrew files and titles. If a name doesn't match anything, the browser console (F12) shows a warning that names it.

## Write a quiz

A quiz is a Markdown file in `content/quizzes/`. Students answer every question and press **Submit answers**. They then see their score, which answers were right or wrong, and your feedback. **Try again** starts over.

````markdown
# Python Basics Quiz

## What does `len([1, 2, 3])` return?
- [ ] 2
  > Not quite: len counts the items.
- [x] 3
  > Correct! The list has three items.
- [ ] 6

## Which names are valid?
```python
# code blocks can be part of the question
```
- [x] `total_sum`
- [ ] `2nd_place`
  > A name can't start with a digit.
- [x] `_count`
> Shown after submitting: an explanation for the whole question.
````

- `# ` (optional) is the quiz title. Any text before the first question is shown at the top.
- Each `## ` starts a new question. Text and code blocks under it are part of the question.
- `- [ ]` is an option and `- [x]` is a correct option. If a question has more than one `[x]`, it shows checkboxes with "Choose all that apply". A question is only marked correct if exactly the right options are chosen.
- An **indented** `> ` line under an option is that option's feedback. It shows after submitting, for the options the student chose and for the correct ones.
- An **unindented** `> ` line after the options is an explanation for the whole question.
- A question with no options or no `[x]` is skipped. The browser console (F12) shows a warning that names it.

Then add it to a topic in `topics.json`: `"quizzes": ["quizzes/my-quiz.md"]`. To give it a different title, use `"quizzes": [{ "title": "Week 1 quiz", "file": "quizzes/my-quiz.md" }]`.

The text on the Main page comes from `content/home.md`. Edit it like any other Markdown notes file (to use a different file, set `"home"` in the `site` block).

Under the text, "Some of the topics covered in this course" shows a grid of small live animations. The tiles, their titles and their order are set in `TILES` at the top of `js/home-tiles.js`, and the Hebrew titles are in `js/i18n.js`.

To change the site name (`title` + `author`, shown as "Practical Programming by Dr. Tal Alon"), subtitle or footer, edit the `site` block at the top of `topics.json`.

> Tip: if the home page shows an error after an edit, the JSON probably has a missing comma or quote. Paste it into <https://jsonlint.com> to find the error.

## Hebrew version

The language button in the top bar (עב / EN) switches the whole site between English and Hebrew. In Hebrew the page reads right to left, while code, program output and formulas stay in English and left to right. The choice is remembered in the browser.

Where the Hebrew text lives:

- **Notes, quizzes and the Main page:** a file with the same path under `content/he/`. For example the Hebrew of `content/topics/numpy_basics.md` is `content/he/topics/numpy_basics.md`. Quizzes use the same format as the English ones.
- **Text in `topics.json`:** a field with `_he` added to its name, next to the English one, e.g. `"title_he"`, `"blurb_he"`, a video's `"title_he"`, a bot's `"label_he"` and `"description_he"`, a link's or file's `"label_he"`. The `site` block takes `"title_he"`, `"author_he"`, `"subtitle_he"` and `"footer_he"`.
- **Buttons and messages of the site itself:** `js/i18n.js`.

Anything without a Hebrew version is shown in English, so a new topic works in both languages right away. When you change an English note, remember to update its Hebrew file too.

## View counts

Each topic shows a faint `👁 12` next to its title, and each item (bot, video, written material, quiz, simulation, file, link) shows one too. A topic counts when its page is opened. An item counts when it is opened in list view or scrolled into sight in card view; bots, files and links count when clicked. Each counts at most once per page load, and nothing is counted while you test on `localhost`.

The numbers are kept by [Abacus](https://abacus.jasoncameron.dev), a free counter service, under the name in `"views"` in the `site` block of `content/topics.json`. Remove that line to turn the counts off. An item's count follows its file name or link, so renaming a file or changing a link starts that count again from zero.

## My stats (students' XP)

**My stats** shows each student their own XP from your Google Sheet after they sign in with Google: the beakers animation, their exercise grade, XP per exercise, מבדק, attendance and activities, their class place with an anonymous top 10, and your notes. It needs a one-time setup, described in [apps-script/README.md](apps-script/README.md). Until then it's hidden, and `?stats&demo` shows it with made-up numbers.

## Publish for free with GitHub Pages

1. Create a free account at <https://github.com> and click **New repository**. Name it (e.g. `class-site`) and make it **Public**.
2. Upload the files. Either drag this folder's contents onto **Add file → Upload files**, or use git:
   ```bash
   git init && git add . && git commit -m "Class site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/class-site.git
   git push -u origin main
   ```
3. In the repo go to **Settings → Pages**, choose **Deploy from a branch**, then branch **main** and folder **/ (root)**, and save.
4. After a minute the site is live at `https://<your-username>.github.io/class-site/`. Share that link with students, or put it on a QR code.

To update the site later, upload or push the changed files. The site refreshes by itself within a minute or two.

## Files

```
index.html            the whole site: Main page + every topic (switches in place)
topic.html            redirect for old topic.html?id=... links
css/style.css         colours, layout, colour schemes
js/ascii-bg.js        interactive ASCII background
js/app.js             reads topics.json and builds the pages
js/i18n.js            the language button and the site's Hebrew interface text
js/grid-sim.js        the grid path-finding simulation (BFS, DFS, A*)
js/digit-sim.js       the handwritten digit simulation (draw a digit, a neural network guesses it)
js/monte-carlo-sim.js the Monte Carlo π simulation (estimate π by throwing darts)
js/deadline-sim.js    the "will we make the deadline?" Monte Carlo risk simulation
js/stats.js           the My stats page (sign-in, beakers, XP, top 10, notes)
apps-script/          the script for the XP sheet, and how to set it up
content/topics.json   your topics  ← edit this
content/home.md       Main page text ← and this
content/topics/*.md   your notes   ← and these
content/quizzes/*.md  your quizzes ← and these
content/he/           the Hebrew notes and quizzes (same file names)
content/files/        downloads (zip files) ← and these
assets/               images, PDFs, worksheets
assets/models/        the digit simulation's trained network (784 → 64 → 10, trained on MNIST)
```
