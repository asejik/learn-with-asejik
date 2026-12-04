// Lesson SVG is inserted as raw markup (dangerouslySetInnerHTML), so the build
// rejects anything in it that could run code or load from elsewhere (P16-S06).

const BANNED_ELEMENTS = ["script", "foreignObject", "iframe", "embed", "object", "meta", "base"];

/** Problems that make an SVG unsafe to insert as raw markup; empty when safe */
export function unsafeSvgProblems(svg: string): string[] {
  const problems: string[] = [];
  if (!/^<svg[\s>]/i.test(svg.trim())) problems.push("must start with <svg");

  for (const name of BANNED_ELEMENTS) {
    if (new RegExp(`<\\s*${name}[\\s/>]`, "i").test(svg)) problems.push(`<${name}> is not allowed`);
  }
  if (/javascript:/i.test(svg)) problems.push("javascript: is not allowed");

  // Attributes are checked inside tags only, so lesson text such as "turn on = off" is fine
  for (const [tag] of Array.from(svg.matchAll(/<[^>]+>/g))) {
    const handler = /\s(on[a-z]+)\s*=/i.exec(tag);
    if (handler) problems.push(`event attribute ${handler[1]} is not allowed`);
    if (/\ssrc\s*=/i.test(tag)) problems.push("src attributes are not allowed");
    for (const [, value] of Array.from(tag.matchAll(/\s(?:xlink:)?href\s*=\s*["']?([^"'\s>]*)/gi))) {
      if (!value.startsWith("#")) problems.push(`href "${value}" must point inside the picture (start with #)`);
    }
  }
  return problems;
}
