# Contributing to CSNotes

Thank you for helping improve this repository! Whether you're fixing formatting, renaming image files, or uploading your own notes, every contribution helps make this a better resource for everyone.

The notes are published on the [CSNotes site](https://cs-notes-uwo.vercel.app/) and also readable on GitHub. Follow [SETUP.md](SETUP.md) if you want to keep the repo inside an Obsidian vault.

---

## Table of Contents

- [Getting Started with Git](#getting-started-with-git)
- [Previewing the site](#previewing-the-site)
- [Ways to Contribute](#ways-to-contribute)
  - [1. Fix Markdown Syntax](#1-fix-markdown-syntax)
  - [2. Rename Image Files](#2-rename-image-files)
  - [3. Upload Your Own Notes](#3-upload-your-own-notes)
  - [4. Set Folder Order](#4-set-folder-order)
- [Repository Structure Example](#repository-structure-example)
- [Submitting Your Contribution](#submitting-your-contribution)

---

## Getting Started with Git

New to Git? No worries! Here's a quick-reference cheat sheet to get you up and running:

📄 [Git Cheat Sheet (PDF)](https://about.gitlab.com/images/press/git-cheat-sheet.pdf)

**Basic workflow for contributing:**

1. **Fork** this repository using the "Fork" button on GitHub.
2. **Clone** your fork to your local machine:
   ```bash
   git clone https://github.com/<your-username>/CSNotes.git
   ```
3. **Create a new branch** for your changes:
   ```bash
   git checkout -b fix/markdown-syntax-2212
   ```
4. Make your changes locally.
5. **Stage and commit** your changes:
   ```bash
   git add .
   git commit -m "Fix image link syntax in SoftwareTesting.md"
   ```
6. **Push** your branch to your fork:
   ```bash
   git push origin fix/markdown-syntax-2212
   ```
7. Open a **Pull Request** from your fork to the `main` branch of this repo.

---

## Previewing the site

The live site is [cs-notes-uwo.vercel.app](https://cs-notes-uwo.vercel.app/). To preview locally:

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). The site copies each course `assets/` folder into `public/` before `dev` and `build`.

---

## Ways to Contribute

### 1. Fix Markdown Syntax

Some notes were originally written in [Notion](https://www.notion.so/) or [Obsidian](https://obsidian.md/), which use slightly different Markdown flavors than GitHub and the CSNotes site. Preview the note on both GitHub and the site after you edit it.

**Common issues to look out for and fix:**

- **Callout blocks** — GitHub alerts such as `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, and `> [!CAUTION]` render on the site. Keep that syntax.
- **Embedded images** — Obsidian uses `![[image.png]]` syntax. Use standard Markdown: `![alt text](path/to/image.png)`.
- **Obsidian image widths** — `![CommonSets|697](assets/Sets/CommonSets.png)` is supported on the site. GitHub shows the image at its normal size.
- **Internal links** — Obsidian wiki-links like `[[Note Name]]` are not supported. Replace them with standard relative links: `[Note Name](../path/Note%20Name.md)`.
- **LaTeX/Math** — Use `$...$` for inline math and `$$...$$` for display math.
- **`#`, `%` and `&` in math** — GitHub drops the backslash from `\#`, `\%` and `\&`. Write three backslashes (`\\\#`, `\\\%`, `\\\&`), for example `$\\\#_{a}(w)$` and `$25\\\%$`. Both GitHub and the site render these correctly.
- **Colored and highlighted text** — Wrap words in a color tag to color them (`<red>wrong</red>`) or in an `hl-` tag to highlight them (`<hl-yellow>key idea</hl-yellow>`). The colors are `red`, `orange`, `yellow`, `green`, `teal`, `blue`, `purple`, `pink` and `gray`, and each one adapts to the light and dark themes. Tags can hold **bold**, *italics*, `code` and math, and can be nested (`<hl-yellow><red>both</red></hl-yellow>`). Keep the opening and closing tags in the same paragraph, list item, heading or table cell. GitHub hides the tags and shows the text inside as normal markdown.
- **Colored and highlighted math** — Inside a formula, use the same color names with `\textcolor{red}{x}` to color part of it or `\colorbox{green}{2.1}` to highlight it. The site adapts these to the light and dark themes and reads everything inside `\colorbox` as math, so `\colorbox{blue}{\theta_1}` works. Hex codes such as `#1c4d30` stay fixed in both themes. Other renderers, such as Obsidian, show their own fixed colors and read the inside of `\colorbox` as plain text. In a `$$` block, write `\colorbox{blue}{$\theta_1$}` if symbols inside the box should also render there.
- **Checkboxes and task lists** — Use standard GitHub syntax: `- [ ]` and `- [x]`.
- **Clickable images** — On the site, clicking a note image opens a larger preview.

If you find a note that doesn't render properly, feel free to open a pull request with the fix.

**You are able to change both the syntax and alter the content or meaning of the notes**.

*However*, these changes (the altering of the note content) will most likely take more time to review and merge as maintainers will have to check it more thoroughly.

---

### 2. Rename Image Files

Image files in the `assets/` folders sometimes have unclear or inconsistent names, making them hard to identify or link to. You can help by renaming them to be more descriptive and consistent.

**Guidelines for renaming:**

- Use **PascalCase** (e.g., `WaterfallProcessModel.png`) — this is the existing convention in the repo, please follow it.
- The name should clearly describe what the image shows (e.g., `UMLClassDiagramExample.png` instead of `img1.png`).
- After renaming a file, **make sure to update any references** to that file inside the corresponding `.md` notes.
- Keep the file extension lowercase (`.png`, `.jpeg`).

Two layouts are already in the repo. Keep the layout the course already uses:

- Year 2 courses store images in `assets/<NoteName>/`.
- Newer Year 3 courses store images directly in the course `assets/` folder.

**Example:**

```
Before: assets/SoftwareTesting/img_023.png
After:  assets/SoftwareTesting/BoundaryValueAnalysisExample.png
```

And in the corresponding `.md` file, update:
```markdown
Before: ![](assets/SoftwareTesting/img_023.png)
After: ![BoundaryValueAnalysisExample](assets/SoftwareTesting/BoundaryValueAnalysisExample.png)
```

---

### 3. Upload Your Own Notes

Have notes for a course not yet covered in this repo? Contributions of new notes are very welcome!

**Guidelines for uploading notes:**

- Notes must be written in **Markdown** format. If you're new to Markdown, refer to this cheat sheet: [Markdown Cheat Sheet](https://markdownguide.offshoot.io/cheat-sheet/)
- Place your notes in the correct year and course folder (e.g., `Year2/2212/`). If the folder doesn't exist yet, create it following the existing structure.
- Course folders are named with the numeric course code (`2212`, `3350`).
- Use nested folders when a course is split into chapters, tutorials, or other sequential groups.
- If your note includes images, put them in the course `assets/` folder, using `assets/<NoteName>/` when that course already groups images that way, and link them using relative paths.
- Add a `README.md` to any new course folder. The first `#` heading should be `CODE - Course Title` (for example `# 3350 - Computer Organization`). Link the notes there in study order so GitHub readers can follow the course. The site uses those links as card titles when the link text differs from the file name.
- Add or update `ORDER.md` in every folder whose notes or subfolders should appear in a set sequence. See [Set Folder Order](#4-set-folder-order).
- `README.md` and `ORDER.md` are site metadata. They do not show up as notes.
- Make sure your notes **render correctly on GitHub and on the site** before submitting.

**Folder structure to follow:**

```
YearX/
└── XXXX/                    ← Course code
    ├── README.md
    ├── ORDER.md
    ├── TopicName.md
    ├── ChapterFolder/
    │   ├── ORDER.md
    │   └── Part 1.md
    └── assets/
        └── ImageName.png
```

---

### 4. Set Folder Order

Course notes are sequential, so the site lists folders and notes in the order written in `ORDER.md`. Folders are **not** automatically shown before notes.

Put an `ORDER.md` in:

- each year folder (`Year2/ORDER.md`, `Year3/ORDER.md`) to order the course folders
- each course folder
- each nested folder that contains notes or further subfolders

Write a numbered list. `1.` is first, then `2.`, `3.`, and so on. The site shows those cards left to right and top to bottom. The Previous and Next buttons on note pages follow the same order and continue through every note inside a subfolder before moving on. Use the file or folder name. Leave off the `.md` extension.

**Year folder example** (`Year3/ORDER.md`):

```markdown
1. 3000
2. 3307
3. 3331
4. 3350
```

**Course folder example** (`Year3/3350/ORDER.md`):

```markdown
1. CPU and Memory
2. CPU and Memory 2
3. Cache Implementations
4. Synchronous Circuits - Prelude
5. MIPS
6. ch4 - Instruction-Level Parallelism
7. Parallel Architecture
8. GPU Architecture
```

**Nested folder example** (`Year3/3350/ch4 - Instruction-Level Parallelism/ORDER.md`):

```markdown
1. Part 1 - Pipelining
2. Part 2 - Pipeline Hazards
3. Part 3 - Beyond Pipelining
```

When you add, rename, or move a note or subfolder, update the matching `ORDER.md` in the same change. Any item missing from `ORDER.md` is appended after the listed items.

---

## Repository Structure Example

```
CSNotes/
├── README.md
├── CONTRIBUTIONS.md
├── SETUP.md
├── Year2/
│   ├── ORDER.md
│   ├── 2212/
│   │   ├── README.md
│   │   ├── ORDER.md
│   │   ├── Software Engineering.md
│   │   └── assets/
│   │       └── SoftwareEngineering/
│   └── 2214/
│       ├── README.md
│       ├── ORDER.md
│       ├── Sets.md
│       └── assets/
│           └── Sets/
├── Year3/
│   ├── ORDER.md
│   ├── 3000/
│   ├── 3307/
│   ├── 3331/
│   └── 3350/
│       ├── README.md
│       ├── ORDER.md
│       ├── CPU and Memory.md
│       ├── ch4 - Instruction-Level Parallelism/
│       │   ├── ORDER.md
│       │   └── Part 1 - Pipelining.md
│       └── assets/
└── Year4/
```

---

## Submitting Your Contribution

GitHub will pre-fill an issue or pull request form from the templates in `.github/`. Use those instead of a blank issue/PR when you can.

When opening a pull request, please include a brief description of:

- **What** you changed
- **Why** the change was needed (e.g., "Image links used Obsidian syntax which doesn't render on GitHub")
- **Which files** were affected

These notes are licensed under [CC BY-SA 4.0](LICENSE). By contributing, you agree that your notes and edits are shared under the same license.

Thank you for contributing!
