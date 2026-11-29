// Sabina's automatic section tours: turns a section's full explanation into short spoken
// "captions" she presents one after another in her speech bubble, plus the pacing rules.
// Browser-safe and pure so it can be unit-tested.
import type { SabinaSection, SabinaSectionLang } from "./sabina-sections";

/** Longest caption shown at once (characters of markdown). */
export const STEP_MAX = 280;

const isLead = (line: string) => /:\**\s*$/.test(line) && line.replace(/\*/g, "").length < 90;
const isNumbered = (line: string) => /^\d+[.)]\s/.test(line);

/**
 * Splits a markdown explanation into tour steps: one paragraph or bullet per step; a heading
 * line ending with ":" stays with the line after it, and consecutive short numbered steps are
 * grouped so each caption reads as one complete idea.
 */
export function tourSteps(md: string, max = STEP_MAX): string[] {
  const lines = String(md)
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const steps: string[][] = [];
  for (const line of lines) {
    const cur = steps[steps.length - 1];
    const last = cur?.[cur.length - 1];
    const size = cur ? cur.join("\n").length + line.length + 1 : 0;
    const glue =
      !!cur &&
      !!last &&
      size <= max &&
      ((cur.length === 1 && isLead(last)) || (isNumbered(last) && isNumbered(line)));
    if (glue && cur) cur.push(line);
    else steps.push([line]);
  }
  return steps.map((s) => s.join("\n"));
}

/** The captions for one section, in the visitor's language. */
export function sectionTour(section: SabinaSection, lang: SabinaSectionLang): string[] {
  return tourSteps(section.explain[lang]);
}

/**
 * How long a caption stays up when she is not speaking it aloud (muted, or before the
 * browser allows sound): comfortable reading pace, never rushed, never stuck.
 */
export function readingMs(md: string): number {
  const chars = md.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_#]/g, "").length;
  return Math.min(11000, Math.max(3800, Math.round(chars * 52)));
}
