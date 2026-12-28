import { visit } from "unist-util-visit";

const ALERTS = {
  NOTE: "Note",
  TIP: "Tip",
  IMPORTANT: "Important",
  WARNING: "Warning",
  CAUTION: "Caution",
} as const;

type AlertKind = keyof typeof ALERTS;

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

const MARKER = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*$/;

export function remarkGithubAlerts() {
  return (tree: MdNode) => {
    visit(tree, "blockquote", (node: MdNode) => {
      const first = node.children?.[0];
      if (!first || first.type !== "paragraph" || !first.children?.length) return;

      const lead = first.children[0];
      if (!lead || lead.type !== "text" || typeof lead.value !== "string") return;

      const newline = lead.value.search(/\r?\n/);
      const firstLine = (newline === -1 ? lead.value : lead.value.slice(0, newline)).trim();
      const match = firstLine.match(MARKER);
      if (!match) return;

      const kind = match[1] as AlertKind;
      const rest = newline === -1 ? "" : lead.value.slice(newline).replace(/^\r?\n/, "");
      if (rest) {
        lead.value = rest;
      } else {
        first.children.shift();
        if (first.children.length === 0) node.children?.shift();
      }

      const title: MdNode = {
        type: "paragraph",
        data: { hProperties: { className: ["markdown-alert-title"] } },
        children: [{ type: "text", value: ALERTS[kind] }],
      };
      node.children = [title, ...(node.children ?? [])];
      node.data = {
        ...node.data,
        hName: "div",
        hProperties: {
          className: ["markdown-alert", `markdown-alert-${kind.toLowerCase()}`],
          role: "note",
        },
      };
    });
  };
}
