import katex from "katex";
import rehypeKatex from "rehype-katex";

type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

type Transform = (tree: HastNode, file: unknown) => void;

const PALETTE = new Set(["red", "orange", "yellow", "green", "teal", "blue", "purple", "pink", "gray"]);
const TEXT_COMMANDS = new Set(["text", "textrm", "textbf", "textit", "textsf", "texttt", "textnormal", "textup", "mbox", "hbox", "fbox"]);

function paletteColor(value: string): string | undefined {
  const name = value.trim().toLowerCase().replace(/^grey$/, "gray");
  return PALETTE.has(name) ? name : undefined;
}

function classes(node: HastNode): string[] {
  const value = node.properties?.className;
  return Array.isArray(value) ? (value as string[]) : [];
}

function styleOf(node: HastNode): string {
  const value = node.properties?.style;
  return typeof value === "string" ? value : "";
}

/** Reads a `{...}` group starting at or after `from`. */
function readGroup(source: string, from: number): { body: string; end: number } | undefined {
  let start = from;
  while (/\s/.test(source[start] ?? "")) start++;
  if (source[start] !== "{") return undefined;
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    const char = source[i];
    if (char === "\\") i++;
    else if (char === "{") depth++;
    else if (char === "}" && --depth === 0) return { body: source.slice(start + 1, i), end: i + 1 };
  }
  return undefined;
}

const hasDollar = (source: string) => /(^|[^\\])(\\\\)*\$/.test(source);

/**
 * KaTeX reads the contents of `\colorbox` as plain text. For palette colors,
 * switch those contents to math so `\colorbox{green}{\theta_1}` works.
 */
function mathInColorboxes(source: string, display: boolean, depth = 0): string {
  let out = "";
  let i = 0;
  while (i < source.length) {
    const char = source[i];
    if (char === "%") {
      const newline = source.indexOf("\n", i);
      const end = newline < 0 ? source.length : newline;
      out += source.slice(i, end);
      i = end;
      continue;
    }
    if (char !== "\\") {
      if (char === "{") depth++;
      else if (char === "}") depth--;
      out += char;
      i++;
      continue;
    }

    const command = /^\\([a-zA-Z]+|.)/.exec(source.slice(i, i + 40))?.[1] ?? "";
    const after = i + 1 + command.length;
    out += source.slice(i, after);
    i = after;

    if (TEXT_COMMANDS.has(command)) {
      const group = readGroup(source, i);
      if (group) {
        out += source.slice(i, group.end);
        i = group.end;
      }
      continue;
    }
    if (command !== "colorbox" && command !== "fcolorbox") continue;

    let cursor = i;
    if (command === "fcolorbox") {
      const border = readGroup(source, cursor);
      if (!border) continue;
      cursor = border.end;
    }
    const fill = readGroup(source, cursor);
    const content = fill && readGroup(source, fill.end);
    if (!fill || !content || !paletteColor(fill.body)) continue;

    const inner = mathInColorboxes(content.body, display, depth);
    const style = display && depth === 0 ? "\\displaystyle " : "";
    // A trailing comment would otherwise swallow the closing `}$`.
    const close = inner.includes("%") ? "\n}$" : "}$";
    out += source.slice(i, fill.end);
    out += hasDollar(content.body) || !inner.trim() ? `{${inner}}` : `{$${style}{${inner}${close}}`;
    i = content.end;
  }
  return out;
}

function parses(source: string, displayMode: boolean): boolean {
  try {
    katex.renderToString(source, { displayMode, throwOnError: true, strict: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function prepare(node: HastNode, parent?: HastNode) {
  const names = classes(node);
  if (names.includes("language-math") || names.includes("math-display") || names.includes("math-inline")) {
    const display = names.includes("math-display") || (names.includes("language-math") && parent?.tagName === "pre");
    for (const child of node.children ?? []) {
      if (child.type !== "text" || !child.value?.includes("colorbox")) continue;
      const next = mathInColorboxes(child.value, display);
      if (next !== child.value && parses(next, display)) child.value = next;
    }
    return;
  }
  node.children?.forEach((child) => prepare(child, node));
}

const COLOR_DECL = /(^|;)(\s*)(color|background-color|border-color):\s*([a-zA-Z]+)\s*(?=;|$)/g;

/** True when `node` is the vlist of a `\colorbox` filled with a palette color. */
function isThemedBox(node: HastNode): boolean {
  if (!classes(node).includes("vlist")) return false;
  const fill = node.children?.[0]?.children?.[1];
  if (!fill || !classes(fill).some((name) => name === "colorbox" || name === "fcolorbox")) return false;
  const match = /background-color:\s*([a-zA-Z]+)/.exec(styleOf(fill));
  return !!match && !!paletteColor(match[1]);
}

function recolor(node: HastNode, highlighted: boolean) {
  if (node.type === "element" && classes(node).includes("katex-mathml")) return;
  const inside = highlighted || classes(node).includes("md-highlight") || isThemedBox(node);
  const style = styleOf(node);
  if (style.includes("color")) {
    node.properties!.style = style.replace(COLOR_DECL, (full, lead, space, property, value) => {
      const color = paletteColor(value);
      if (!color) return full;
      const ink = `var(--md-${color})`;
      const themed =
        property === "background-color"
          ? `var(--md-${color}-hl)`
          : property === "color" && inside
            ? `color-mix(in srgb, ${ink} 70%, var(--text))`
            : ink;
      return `${lead}${space}${property}:${themed}`;
    });
  }
  node.children?.forEach((child) => recolor(child, inside));
}

/**
 * Renders math with KaTeX. Palette color names in `\textcolor`, `\color`,
 * `\colorbox` and `\fcolorbox` use the same theme-aware colors as the text tags.
 */
export function rehypeThemedKatex(): Transform {
  const render = rehypeKatex() as unknown as Transform;
  return (tree, file) => {
    prepare(tree);
    render(tree, file);
    recolor(tree, false);
  };
}
