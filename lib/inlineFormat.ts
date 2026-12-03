/**
 * The small amount of formatting lesson paragraphs may use:
 * - a line starting with "- " is a list item (consecutive items form one list);
 * - **text** is bold.
 * Everything else is plain text. The result is data, never HTML, so lesson
 * text cannot inject markup.
 */
export interface Span {
  text: string;
  bold: boolean;
}

export type Block = { kind: "text"; spans: Span[] } | { kind: "list"; items: Span[][] };

export function parseSpans(line: string): Span[] {
  return line
    .split("**")
    .map((text, i) => ({ text, bold: i % 2 === 1 }))
    .filter((s) => s.text !== "");
}

export function parseParagraph(paragraph: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of paragraph.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const last = blocks[blocks.length - 1];
    if (line.startsWith("- ")) {
      const spans = parseSpans(line.slice(2).trim());
      if (last?.kind === "list") last.items.push(spans);
      else blocks.push({ kind: "list", items: [spans] });
    } else {
      blocks.push({ kind: "text", spans: parseSpans(line) });
    }
  }
  return blocks;
}

/** Problems that would show raw formatting characters on screen. */
export function formattingProblems(paragraph: string): string[] {
  const problems: string[] = [];
  for (const line of paragraph.split("\n")) {
    if ((line.match(/\*\*/g) ?? []).length % 2 === 1) problems.push(`unclosed ** in "${line}"`);
    if (line.includes("`")) problems.push(`backtick in "${line}"`);
    if (/^\s*[*+] /.test(line)) problems.push(`list items start with "- ", not "${line.trim()[0]}"`);
  }
  return problems;
}
