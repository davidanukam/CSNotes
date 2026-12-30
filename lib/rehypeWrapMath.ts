type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

/** KaTeX segments shorter than this (in visible characters) stay unbreakable. */
const MIN_SPLIT_LENGTH = 16;
/** Bracketed groups up to this length, such as `(0,1)`, stay on one line. */
const MAX_GROUP_LENGTH = 14;

const NBSP = "\u00a0";
const FLAT_ATOMS = new Set(["mord", "mbin", "mrel", "mopen", "mclose", "mpunct", "minner", "mspace", "mop"]);

function classes(node: HastNode): string[] {
  const value = node.properties?.className;
  return Array.isArray(value) ? (value as string[]) : [];
}

function has(node: HastNode | undefined, name: string): boolean {
  return !!node && classes(node).includes(name);
}

function textOf(node: HastNode): string {
  if (node.type === "text") return (node.value ?? "").replace(/\u200b/g, "");
  return (node.children ?? []).map(textOf).join("");
}

function span(className: string[], children: HastNode[], properties: Record<string, unknown> = {}): HastNode {
  return { type: "element", tagName: "span", properties: { ...properties, className }, children };
}

function isPlainGroup(node: HastNode): boolean {
  const names = classes(node);
  const kids = node.children ?? [];
  if (names.length !== 1 || names[0] !== "mord" || node.properties?.style) return false;
  if (kids.length < 2) return false;
  return kids.every((kid) => kid.type === "element" && FLAT_ATOMS.has(classes(kid)[0] ?? ""));
}

function splitText(node: HastNode): HastNode[] {
  const kids = node.children ?? [];
  const only = kids[0];
  if (kids.length !== 1 || only.children?.length !== 1 || only.children[0].type !== "text") return [node];
  const words = (only.children[0].value ?? "").match(new RegExp(`[^${NBSP} ]*[${NBSP} ]+|[^${NBSP} ]+$`, "g"));
  if (!words || words.length < 2) return [node];
  return words.map((word) =>
    span(classes(node), [span(classes(only), [{ type: "text", value: word }], only.properties)], node.properties),
  );
}

function flatten(nodes: HastNode[]): HastNode[] {
  return nodes.flatMap((node) => {
    if (isPlainGroup(node)) return flatten(node.children ?? []);
    if (has(node, "text")) return splitText(node);
    return [node];
  });
}

function endsWithSpace(node: HastNode): boolean {
  return /[\u00a0 ]$/.test(textOf(node));
}

function canBreakAfter(node: HastNode, next: HastNode): boolean {
  if (has(next, "mspace") || has(next, "mclose")) return false;
  if (has(node, "mpunct") || has(node, "mrel") || has(node, "mbin")) return true;
  if (has(node, "text")) return endsWithSpace(node);
  return has(next, "text") && /^[\u00a0 ]/.test(textOf(next));
}

function groupLength(atoms: HastNode[], start: number): number {
  let depth = 0;
  let length = 0;
  for (let i = start; i < atoms.length; i++) {
    length += textOf(atoms[i]).length;
    if (has(atoms[i], "mopen")) depth++;
    if (has(atoms[i], "mclose") && --depth === 0) return length;
  }
  return length;
}

function splitBase(base: HastNode): HastNode[] {
  const [strut, ...rest] = base.children ?? [];
  if (!has(base, "base") || !has(strut, "strut")) return [base];

  const length = textOf(base).length;
  if (length < MIN_SPLIT_LENGTH) return [base];

  const atoms = flatten(rest);
  const pieces: HastNode[][] = [];
  let current: HastNode[] = [];
  const groups: boolean[] = [];

  for (let i = 0; i < atoms.length; i++) {
    const atom = atoms[i];
    current.push(atom);
    if (has(atom, "mopen")) groups.push(groupLength(atoms, i) <= MAX_GROUP_LENGTH);
    if (has(atom, "mclose")) groups.pop();

    let last = i;
    let spaced = false;
    while (has(atoms[last + 1], "mspace")) {
      last++;
      current.push(atoms[last]);
      if (endsWithSpace(atoms[last])) spaced = true;
    }
    i = last;

    const next = atoms[i + 1];
    if (!next || groups.includes(true) || has(atom, "mopen")) continue;
    if ((spaced && !has(next, "mclose")) || canBreakAfter(atom, next)) {
      // Keep a leading space on this line so the next line starts flush.
      if (has(next, "text") && !textOf(next).trim()) {
        current.push(next);
        i++;
        if (!atoms[i + 1] || has(atoms[i + 1], "mclose")) continue;
      }
      pieces.push(current);
      current = [];
    }
  }
  if (current.length) pieces.push(current);
  if (pieces.length < 2) return [base];

  return pieces.map((piece) => {
    return span(classes(base), [{ ...strut, properties: { ...strut.properties } }, ...piece], base.properties);
  });
}

function walk(node: HastNode) {
  if (has(node, "katex-display") || node.tagName === "table" || node.tagName === "pre") return;
  if (has(node, "katex-html")) {
    node.children = (node.children ?? []).flatMap(splitBase);
    return;
  }
  node.children?.forEach(walk);
}

/** Adds line-break opportunities inside long inline KaTeX formulas. */
export function rehypeWrapMath() {
  return (tree: HastNode) => {
    walk(tree);
  };
}
