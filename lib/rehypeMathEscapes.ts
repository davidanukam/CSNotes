type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

/** Two or three backslashes before `#`, `%` or `&`, as written for GitHub. */
const GITHUB_ESCAPE = /(?<!\\)\\{2,3}([#%&])/g;

function isMath(node: HastNode): boolean {
  const value = node.properties?.className;
  return node.tagName === "code" && Array.isArray(value) && value.includes("language-math");
}

function walk(node: HastNode) {
  if (isMath(node)) {
    for (const child of node.children ?? []) {
      if (child.type === "text" && child.value) {
        child.value = child.value.replace(GITHUB_ESCAPE, "\\$1");
      }
    }
    return;
  }
  node.children?.forEach(walk);
}

/**
 * GitHub removes one backslash from `\#`, `\%` and `\&` in math, so notes write
 * `\\\#`, `\\\%` and `\\\&`. Turns those back into single escapes for KaTeX.
 */
export function rehypeMathEscapes() {
  return (tree: HastNode) => {
    walk(tree);
  };
}
