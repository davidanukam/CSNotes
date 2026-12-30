import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { rehypeMathEscapes } from "@/lib/rehypeMathEscapes";
import { rehypeThemedKatex } from "@/lib/rehypeThemedKatex";
import { remarkGithubAlerts } from "@/lib/remarkAlerts";
import { remarkColors } from "@/lib/remarkColors";

const components: Components = {
  a: ({ children }) => <span>{children}</span>,
  img: ({ src, alt }) => <img src={typeof src === "string" ? src : ""} alt={alt ?? ""} />,
};

export function NotePreview({ markdown }: { markdown: string }) {
  if (!markdown) return null;
  return (
    <div className="note-preview markdown" aria-hidden="true">
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath, remarkGithubAlerts, remarkColors]} rehypePlugins={[rehypeMathEscapes, rehypeThemedKatex]} components={components}>
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
