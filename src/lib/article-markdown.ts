export type InlineNode =
  | { type: "text"; text: string }
  | { type: "code"; text: string }
  | { type: "strong"; children: InlineNode[] }
  | { type: "link"; href: string; text: string };

export type BlockNode =
  | { type: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; children: InlineNode[] }
  | { type: "paragraph"; children: InlineNode[] }
  | { type: "code"; text: string };

const FENCE = /```[^\n]*\n([\s\S]*?)```/g;
const URL_IN_TEXT = /https?:\/\/[^\s<]+/g;

function linkify(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  let cursor = 0;
  for (const match of text.matchAll(URL_IN_TEXT)) {
    const index = match.index ?? 0;
    if (index > cursor) nodes.push({ type: "text", text: text.slice(cursor, index) });
    let href = match[0];
    let trailing = "";
    while (/[.,;:!?]$/.test(href)) {
      trailing = href.slice(-1) + trailing;
      href = href.slice(0, -1);
    }
    nodes.push({ type: "link", href, text: href });
    if (trailing) nodes.push({ type: "text", text: trailing });
    cursor = index + match[0].length;
  }
  if (cursor < text.length) nodes.push({ type: "text", text: text.slice(cursor) });
  return nodes;
}

export function parseInlines(input: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  let buffer = "";

  const flush = () => {
    if (!buffer) return;
    nodes.push(...linkify(buffer));
    buffer = "";
  };

  for (let i = 0; i < input.length; ) {
    if (input[i] === "`") {
      const end = input.indexOf("`", i + 1);
      if (end !== -1) {
        flush();
        nodes.push({ type: "code", text: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    if (input.startsWith("**", i)) {
      const end = input.indexOf("**", i + 2);
      if (end !== -1) {
        flush();
        nodes.push({ type: "strong", children: parseInlines(input.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }
    buffer += input[i];
    i += 1;
  }
  flush();
  return nodes;
}

function appendProse(blocks: BlockNode[], chunk: string) {
  for (const piece of chunk.split(/\n{2,}/)) {
    const body = piece.trim();
    if (!body) continue;
    const heading = /^(#{1,6})[ \t]+([^\n]+)$/.exec(body);
    if (heading) {
      blocks.push({
        type: "heading",
        level: heading[1].length as 1 | 2 | 3 | 4 | 5 | 6,
        children: parseInlines(heading[2].trim()),
      });
      continue;
    }
    blocks.push({
      type: "paragraph",
      children: parseInlines(body.replace(/[ \t]*\n[ \t]*/g, " ")),
    });
  }
}

export function parseArticleMarkdown(source: string): BlockNode[] {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const blocks: BlockNode[] = [];
  let cursor = 0;
  for (const match of text.matchAll(FENCE)) {
    const index = match.index ?? 0;
    appendProse(blocks, text.slice(cursor, index));
    blocks.push({ type: "code", text: match[1].replace(/\n$/, "") });
    cursor = index + match[0].length;
  }
  appendProse(blocks, text.slice(cursor));
  return blocks;
}

export function inlineVisibleText(nodes: InlineNode[]): string {
  return nodes
    .map((node) => {
      if (node.type === "text" || node.type === "code" || node.type === "link") return node.text;
      return inlineVisibleText(node.children);
    })
    .join("");
}

export function articleVisibleText(source: string): string {
  return parseArticleMarkdown(source)
    .map((block) => (block.type === "code" ? block.text : inlineVisibleText(block.children)))
    .join("\n\n");
}
