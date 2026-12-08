import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { articleVisibleText, parseArticleMarkdown, type BlockNode, type InlineNode } from "./article-markdown.ts";

const source = readFileSync(new URL("../content/writing/csp-img-src-redirect.md", import.meta.url), "utf8");

function sourceVisibleText(markdown: string): string {
  const text = markdown.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const parts: string[] = [];
  const fence = /```[^\n]*\n([\s\S]*?)```/g;
  let cursor = 0;
  for (const match of text.matchAll(fence)) {
    const index = match.index ?? 0;
    parts.push(proseVisibleText(text.slice(cursor, index)));
    parts.push(match[1].replace(/\n$/, ""));
    cursor = index + match[0].length;
  }
  parts.push(proseVisibleText(text.slice(cursor)));
  return parts.filter((part) => part.length > 0).join("\n\n");
}

function proseVisibleText(chunk: string): string {
  return chunk
    .replace(/^#{1,6}[ \t]+/gm, "")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\*\*/g, "")
    .trim()
    .split(/\n{2,}/)
    .map((part) => part.replace(/[ \t]*\n[ \t]*/g, " ").trim())
    .filter(Boolean)
    .join("\n\n");
}

function links(nodes: InlineNode[], found: InlineNode[] = []): InlineNode[] {
  for (const node of nodes) {
    if (node.type === "link") found.push(node);
    if (node.type === "strong") links(node.children, found);
  }
  return found;
}

test("the write-up keeps every word, code block, and link", () => {
  const blocks = parseArticleMarkdown(source);
  assert.equal(articleVisibleText(source), sourceVisibleText(source));

  const heading = blocks.find((block): block is Extract<BlockNode, { type: "heading" }> => block.type === "heading");
  assert.equal(heading?.level, 1);
  assert.equal(
    heading && heading.children.map((node) => (node.type === "text" ? node.text : "")).join(""),
    "What img src self blocked, and what still reached the second origin",
  );

  const code = blocks.filter((block): block is Extract<BlockNode, { type: "code" }> => block.type === "code");
  assert.equal(code.length, 4);
  assert.equal(code[0].text, "Content-Security-Policy: img-src 'self'");
  assert.match(code[1].text, /per_hop_check=check if mode == "perhop" else None/);
  assert.match(code[2].text, /HTTPConnection\(ip, port, timeout=TIMEOUT\)/);
  assert.match(code[3].text, /python3 verify\/run_verify\.py/);

  const found = blocks.flatMap((block) => (block.type === "code" ? [] : links(block.children)));
  assert.deepEqual(
    found.map((node) => (node.type === "link" ? { href: node.href, text: node.text } : node)),
    [
      {
        href: "https://github.com/dr-winner/csp-img-src-redirect-kit",
        text: "https://github.com/dr-winner/csp-img-src-redirect-kit",
      },
    ],
  );
});
