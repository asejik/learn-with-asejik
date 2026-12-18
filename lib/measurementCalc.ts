// The measurement calculator's sums, unit changes and checks (reading screens,
// `calculator` field in lib/schema.ts). Pure functions: the numbers a learner
// types are never stored or sent anywhere.

export type Unit = "cm" | "in";

export interface CalcField {
  id: string;
  label: string;
  minCm: number;
  maxCm: number;
  sampleCm: number;
}

export interface CalcResult {
  label: string;
  add: { field: string; times: number }[];
  plusCm: number;
}

const CM_PER_INCH = 2.54;
const FRACTIONS: Record<string, number> = { "¼": 0.25, "½": 0.5, "¾": 0.75 };
const QUARTERS = ["", "¼", "½", "¾"];

// "92", "92.5", ".5", "36 1/4", "36¼", "36 ½", "¾", "3/8"
const LENGTH = /^(?:(\d+(?:\.\d+)?|\.\d+)|(?:(\d+)\s*)?(?:([¼½¾])|(\d+)\/(\d+)))$/;

/** The length typed, in whatever unit it was typed in, or null if it is not one length */
export function parseLength(text: string): number | null {
  const m = LENGTH.exec(text.trim());
  if (!m) return null;
  const [, plain, whole, symbol, top, bottom] = m;
  if (plain !== undefined) return Number(plain);
  const fraction = symbol ? FRACTIONS[symbol] : Number(top) / Number(bottom);
  if (!Number.isFinite(fraction)) return null; // a fraction over 0
  return Number(whole ?? 0) + fraction;
}

const toCm = (value: number, unit: Unit) => (unit === "cm" ? value : value * CM_PER_INCH);

/** The length in the unit, rounded as that unit is read: 0.5 cm, or ¼ inch */
function rounded(cm: number, unit: Unit): number {
  const step = unit === "cm" ? 2 : 4;
  const value = Math.round((unit === "cm" ? cm : cm / CM_PER_INCH) * step) / step;
  return value === 0 ? 0 : value; // never -0
}

/** A number for an entry box, no unit: "92.5", "36¼" */
export function formatNumber(value: number, unit: Unit): string {
  if (unit === "cm") return String(value);
  const sign = value < 0 ? "-" : "";
  const whole = Math.floor(Math.abs(value));
  const quarter = QUARTERS[Math.round((Math.abs(value) - whole) * 4)];
  return sign + (whole === 0 && quarter ? quarter : `${whole}${quarter}`);
}

/** A length from cm, rounded and with its unit: "51.5 cm", "36¼ in" */
export function formatLength(cm: number, unit: Unit): string {
  return `${formatNumber(rounded(cm, unit), unit)} ${unit}`;
}

/** A field's sensible range in the learner's unit: { from: "70", to: "150 cm" } */
export function rangeOf(field: CalcField, unit: Unit) {
  return { from: formatNumber(rounded(field.minCm, unit), unit), to: formatLength(field.maxCm, unit) };
}

export type EntryCheck =
  | { cm: number }
  | { problem: "empty" | "not-a-number" | "too-small" | "too-large"; message: string };

/** The entry as cm, or what is wrong with it in words the learner can act on */
export function checkEntry(text: string, field: CalcField, unit: Unit): EntryCheck {
  if (text.trim() === "") return { problem: "empty", message: `Enter a number for ${field.label}` };
  const value = parseLength(text);
  if (value === null) {
    return { problem: "not-a-number", message: `Enter a number, like ${unit === "cm" ? "92 or 92.5" : "36 or 36 1/4"}` };
  }
  const cm = toCm(value, unit);
  if (cm >= field.minCm && cm <= field.maxCm) return { cm };
  const { from, to } = rangeOf(field, unit);
  const range = `between ${from} and ${to}`;
  const size = cm < field.minCm ? "small" : "large";
  return {
    problem: cm < field.minCm ? "too-small" : "too-large",
    message: `That looks too ${size} for ${field.label}: ${range}. Check you measured in ${unit === "cm" ? "cm" : "inches"}.`,
  };
}

/** The result in cm, or null until every measurement it uses has a sensible entry */
export function computeResult(result: CalcResult, cmByField: Record<string, number | undefined>): number | null {
  let total = result.plusCm;
  for (const { field, times } of result.add) {
    const cm = cmByField[field];
    if (cm === undefined) return null;
    total += cm * times;
  }
  return total;
}

/** What is typed, written in the other unit; left as it is if it cannot be read */
export function convertEntry(text: string, from: Unit, to: Unit): string {
  const value = parseLength(text);
  return value === null ? text : formatNumber(rounded(toCm(value, from), to), to);
}

/** The sample person's measurement, written in the learner's unit */
export function sampleEntry(field: CalcField, unit: Unit): string {
  return formatNumber(rounded(field.sampleCm, unit), unit);
}
