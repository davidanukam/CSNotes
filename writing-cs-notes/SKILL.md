---
name: writing-cs-notes
description: Writes and revises Western CS course notes in the CSNotes style. Use when creating, rewriting, or finishing notes under Year1/, Year2/, Year3/, or Year4/, or when the user asks how these notes should be written.
---

# Writing CSNotes

These notes are a student's explanation of a lecture, written so someone who missed class can still study from the page. They are not a transcript and not a textbook chapter.

Surveyed from `Year2/` and `Year3/` except `Year3/3000/`. Match that corpus. Do not copy its unfinished stubs, typos, or crude jokes.

## Where a note lives

- One topic or lecture per `.md` file, in the course folder (`Year3/3000/`).
- The course `README.md` lists the notes in study order, using the same relative links the site already uses.
- Each year, course, and nested notes folder has an `ORDER.md` numbered list of file and folder names. That list is the site card order and the order of the Previous and Next buttons on note pages. Update it when a note or subfolder is added, renamed, or moved.
- Screenshots go in `assets/` beside the note, or in `assets/<NoteName>/` when the course already uses that layout. File names are PascalCase (`CacheCapacityFormula.png`). Link them as `![CacheCapacityFormula](assets/CacheCapacityFormula.png)`.
- Internal links are normal Markdown links to the `.md` file, not wiki links.

## Voice

Write like a person walking through the material, in short paragraphs and bullets.

- Define the term, then say what it is for, then give the smallest example that makes it click.
- Bold the name of a new idea the first time it matters: **residual sum of squares**.
- Keep the lecture's notation. If the slides write $\theta_0$ for the intercept, do not switch to $b$ unless you say they are the same thing.
- A light aside is fine when it sounds natural ("right, duh", "guess what?"). Keep those rare. One or two in a long note is enough. No crude jokes, no emoji asides, no all-caps rants.
- Do not pad. If the slides spend one sentence on a definition, the note can be one short paragraph. If the idea is a procedure, walk the procedure.

## Length

Length follows the amount of content, not a target page count.

- A small topic (one definition, one diagram, one example) can be well under 150 lines.
- A full lecture with several procedures, formulas, and a worked example is usually a few hundred lines. Stop when the lecture is covered.
- Do not leave a heading with "Finish Later" under it. If a section cannot be finished yet, say what is missing in an alert (see below) and do not pretend the section is done.
- Prefer one complete note over two thin ones. Split only when the existing course already splits that way, or when one file would bury the table of contents.

## Structure

A workable shape, adjusted to the lecture:

1. Open with the idea in plain language, or with a one-line review of the previous note if this one depends on it.
2. `##` for the main topics, `###` for the steps inside a topic. The site builds the table of contents from these headings.
3. Definitions, then the formula, then a worked example with actual numbers from the lecture.
4. A short close only when the lecture itself ends with a recap. Do not add a generic summary to every note.

Use:

- Bullet lists for properties and steps.
- Numbered lists for procedures you have to perform in order.
- Tables for comparisons (metrics, losses, classifier families).
- Fenced code blocks with a language tag (`python`, `cpp`, `bash`) when the course is about code. Keep the example short enough to read.
- Inline math `$...$` and display math `$$...$$`.
- For a literal `#`, `%` or `&` inside math, write `\\\#`, `\\\%` or `\\\&` (for example `$M\\\#$` or `$25\\\%$`). GitHub drops the backslash from `\#`, `\%` and `\&`. The site accepts both forms.

## Colored and highlighted text

`<red>text</red>` colors the text and `<hl-yellow>text</hl-yellow>` highlights it. Available colors: `red`, `orange`, `yellow`, `green`, `teal`, `blue`, `purple`, `pink`, `gray`. The site picks a matching shade for the light and dark themes, and GitHub hides the tags and shows plain text.

- Tags work inside paragraphs, list items, headings, table cells and alerts. Open and close each tag in the same one.
- Bold, italics, inline code and inline math can go inside a tag. Nest tags to combine them: `<hl-yellow><red>text</red></hl-yellow>`.
- Inside math, use the same color names: `\textcolor{red}{x}` colors part of a formula and `\colorbox{green}{2.1}` highlights it. The site treats the contents of `\colorbox` as math. Avoid hex codes, which do not adapt to the theme.
- Use color sparingly and give each color a consistent meaning within a note, such as green for correct and red for wrong. Do not rely on color alone to carry meaning, because GitHub readers do not see the text colors.

## Screenshots

Include slide screenshots where needed to help conceptualize things.

Use a screenshot when the picture is the explanation: a state diagram, a pipeline, a plot whose shape is the point, a slide table that is painful to retype and still clearer as an image.

- Do not screenshot a slide that is only a definition. Write the definition.
- Put one or two sentences under the image saying what to notice. An image with no caption leaves the reader guessing.
- Alt text is the file name, PascalCase, matching the repo.
- If the diagram can be rebuilt as a table, a short derivation, or a tiny numeric example, do that instead of a screenshot.

## Examples

Harder ideas need a worked example, not a second definition.

- Use the lecture's own numbers when they exist, and show the arithmetic, not only the final answer.
- One careful example beats three decorative ones.
- If the example needs a figure, a plot, or a screenshot you cannot produce, do not invent the image and do not leave a broken link. Put a Markdown alert where the example belongs, saying exactly what still has to be made or uploaded. Then continue with whatever can be explained in words and numbers.

## Markdown alerts

The site renders GitHub alerts. Ordinary `>` blockquotes stay ordinary blockquotes.

Alerts, also sometimes known as callouts or admonitions, are a Markdown extension based on the blockquote syntax that you can use to emphasize critical information. On GitHub, they are displayed with distinctive colors and icons to indicate the significance of the content.

Use alerts only when they are crucial for user success and limit them to one or two per article to prevent overloading the reader. Additionally, you should avoid placing alerts consecutively. Alerts cannot be nested within other elements.

To add an alert, use a special blockquote line specifying the alert type, followed by the alert information in a standard blockquote. Five types of alerts are available:

> [!NOTE]
> Useful information that users should know, even when skimming content.

> [!TIP]
> Helpful advice for doing things better or more easily.

> [!IMPORTANT]
> Key information users need to know to achieve their goal.

> [!WARNING]
> Urgent info that needs immediate user attention to avoid problems.

> [!CAUTION]
> Advises about risks or negative outcomes of certain actions.

In these notes, a `TIP` is also the right place for "this figure still needs to be uploaded", because the reader cannot finish that section until the picture is there. Do not use an alert for a normal aside.

## What not to do

- Do not paste slide titles and bullet fragments with no explanation between them.
- Do not keep screenshots from an old course site after the notes have been rewritten from new slides. Remove those images and rewrite the surrounding text.
- Do not mention that the note was generated, and do not leave author notes like "NOTE: I WILL REFACTOR THIS".
- Do not change another course's notes while rewriting one course, unless the task says to.

## Checklist

- [ ] The note covers the lecture's topics, including the worked numbers
- [ ] Headings are nested and readable in the table of contents
- [ ] Formulas use the lecture's notation
- [ ] Each hard idea has an example, or an alert saying the example still needs an upload
- [ ] Slide screenshots are included where they help conceptualize the idea, come from the current slides, and have a sentence underneath
- [ ] At most one or two alerts, not stacked
- [ ] The course README links the note
- [ ] The folder `ORDER.md` lists the note or subfolder in study order
