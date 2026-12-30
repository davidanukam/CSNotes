import type { Components, Options } from "react-markdown";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { rehypeMathEscapes } from "@/lib/rehypeMathEscapes";
import { rehypeThemedKatex } from "@/lib/rehypeThemedKatex";
import { rehypeWrapMath } from "@/lib/rehypeWrapMath";
import { remarkGithubAlerts } from "@/lib/remarkAlerts";
import { remarkColors } from "@/lib/remarkColors";
import { MarkdownHashScroll, MarkdownLink } from "./MarkdownLink";
import { MarkdownImage } from "./MarkdownImage";
import { MarkdownMathScroll } from "./MarkdownMathScroll";
import "highlight.js/styles/github-dark.css";

const remarkPlugins: Options["remarkPlugins"] = [remarkGfm, remarkMath, remarkGithubAlerts, remarkColors];
const rehypePlugins: Options["rehypePlugins"] = [
  rehypeSlug,
  rehypeMathEscapes,
  rehypeThemedKatex,
  rehypeWrapMath,
  [rehypeHighlight, { ignoreMissing: true }],
];

const components: Components = {
  img: MarkdownImage,
  a: ({ node: _node, ...props }) => <MarkdownLink {...props} />,
  table: ({ node: _node, ...props }) => (
    <div className="md-table-wrap">
      <table {...props} />
    </div>
  ),
};

export function MarkdownBody({ markdown }: { markdown: string }) {
  return (
    <div className="markdown">
      <MarkdownHashScroll />
      <MarkdownMathScroll content={`${markdown.length}:${markdown.slice(0, 80)}`} />
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        rehypePlugins={rehypePlugins}
        components={components}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
