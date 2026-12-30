type MdNode = {
  type: string;
  value?: string;
  children?: MdNode[];
  data?: {
    hName?: string;
    hProperties?: Record<string, unknown>;
    [key: string]: unknown;
  };
};

type ColorTag = { name: string; color: string; highlight: boolean; closing: boolean };

const COLORS = "red|orange|yellow|green|teal|blue|purple|pink|gr[ae]y";
const TAG_SOURCE = `<(/?)(hl-)?(${COLORS})\\s*>`;
const TAG = new RegExp(`^${TAG_SOURCE}$`, "i");
const TAGS = new RegExp(TAG_SOURCE, "gi");

function parseTag(node: MdNode): ColorTag | undefined {
  if (node.type !== "html" || !node.value) return undefined;
  const match = node.value.match(TAG);
  if (!match) return undefined;
  const color = match[3].toLowerCase().replace("grey", "gray");
  const highlight = !!match[2];
  return { name: `${highlight ? "hl-" : ""}${color}`, color, highlight, closing: !!match[1] };
}

function wrap(tag: ColorTag, children: MdNode[]): MdNode {
  return {
    type: "colorSpan",
    data: {
      hName: tag.highlight ? "mark" : "span",
      hProperties: {
        className: [tag.highlight ? "md-highlight" : "md-color", `md-color-${tag.color}`],
      },
    },
    children,
  };
}

/** Maps the index of each opening tag to the index of its closing tag. */
function pairTags(tags: Array<ColorTag | undefined>): Map<number, number> {
  const pairs = new Map<number, number>();
  const open: number[] = [];
  tags.forEach((tag, index) => {
    if (!tag) return;
    if (!tag.closing) {
      open.push(index);
      return;
    }
    for (let depth = open.length - 1; depth >= 0; depth--) {
      const start = open[depth];
      if (tags[start]?.name !== tag.name) continue;
      pairs.set(start, index);
      open.length = depth;
      return;
    }
  });
  return pairs;
}

function transform(node: MdNode) {
  const children = node.children;
  if (!children) return;
  children.forEach(transform);

  const tags = children.map(parseTag);
  if (!tags.some(Boolean)) return;
  const pairs = pairTags(tags);

  const build = (from: number, to: number): MdNode[] => {
    const out: MdNode[] = [];
    for (let index = from; index < to; index++) {
      const tag = tags[index];
      if (!tag) {
        out.push(children[index]);
        continue;
      }
      // Unpaired tags are dropped, the same way GitHub drops them.
      const end = pairs.get(index);
      if (end === undefined) continue;
      out.push(wrap(tag, build(index + 1, end)));
      index = end;
    }
    return out;
  };

  node.children = build(0, children.length);
}

/** Removes color tags from raw markdown text. */
export function stripColorTags(text: string): string {
  return text.replace(TAGS, "");
}

/**
 * `<red>text</red>` colors text and `<hl-yellow>text</hl-yellow>` highlights it.
 * GitHub strips these unknown tags and shows the text inside as normal markdown.
 */
export function remarkColors() {
  return (tree: MdNode) => {
    transform(tree);
  };
}
