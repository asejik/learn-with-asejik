/**
 * The small amount of formatting lesson paragraphs may use:
 * - a line starting with "- " is a list item (consecutive items form one list);
 * - a line starting with "1. ", "2. " and so on is a numbered list item, for steps in order;
 * - **text** is bold.
 * Everything else is plain text. The result is data, never HTML, so lesson
 * text cannot inject markup.
 */
export interface Span {
  text: string;
  bold: boolean;
}

export type Block =
  | { kind: "text"; spans: Span[] }
  | { kind: "list"; items: Span[][] }
  | { kind: "numbered"; items: Span[][] };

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
    const numbered = line.match(/^\d+\. /);
    if (line.startsWith("- ") || numbered) {
      const kind = numbered ? "numbered" : "list";
      const spans = parseSpans(line.slice(numbered ? numbered[0].length : 2).trim());
      if (last?.kind === kind) last.items.push(spans);
      else blocks.push({ kind, items: [spans] });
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
