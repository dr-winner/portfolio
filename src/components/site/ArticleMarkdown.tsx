import { Fragment } from "react";
import { parseArticleMarkdown, type InlineNode } from "@/lib/article-markdown";

function Inlines({ nodes }: { nodes: InlineNode[] }) {
  return nodes.map((node, index) => {
    if (node.type === "text") return <Fragment key={index}>{node.text}</Fragment>;
    if (node.type === "code") return <code key={index}>{node.text}</code>;
    if (node.type === "strong") {
      return (
        <strong key={index}>
          <Inlines nodes={node.children} />
        </strong>
      );
    }
    const external = /^https?:\/\//.test(node.href);
    return (
      <a key={index} href={node.href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
        {node.text}
      </a>
    );
  });
}

export function ArticleMarkdown({ source }: { source: string }) {
  return parseArticleMarkdown(source).map((block, index) => {
    if (block.type === "code") {
      return (
        <pre key={index}>
          <code>{block.text}</code>
        </pre>
      );
    }
    if (block.type === "heading") {
      const Tag = `h${block.level}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
      return (
        <Tag key={index}>
          <Inlines nodes={block.children} />
        </Tag>
      );
    }
    return (
      <p key={index}>
        <Inlines nodes={block.children} />
      </p>
    );
  });
}
