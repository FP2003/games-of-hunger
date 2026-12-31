/** Small grammar helpers shared by the narrator and content builders. */
export type Article = 'a' | 'an' | 'some' | '';

const LEADING_DETERMINER = /^(?:a|an|the|some|his|her|their|its|your|my|our|this|that|these|those|another|any|no)\s/i;
/** Words after which a bare noun phrase already has its determiner. */
const DETERMINERS = new Set(['a', 'an', 'the', 'some', 'his', 'her', 'their', 'its', 'your', 'my', 'our', 'this', 'that', 'these', 'those', 'of', 'another', 'any', 'no', 'each', 'every']);
/** A determiner two words back covers an adjective between ("an abandoned {item}"). */
const OPENING_DETERMINERS = new Set(['a', 'an', 'the', 'some', 'his', 'her', 'their', 'its', 'your', 'my', 'our', 'this', 'that', 'another']);

/** Derive 'a', 'an' or 'some' from a bare noun phrase such as "bandage" or "rations". */
export function deriveArticle(name: string): Exclude<Article, ''> {
  const head = name.trim().split(/\s+(?:of|and|with)\s+/i)[0];
  const last = head.split(/\s+/).pop()?.toLowerCase() ?? '';
  if (/[^su']s$/.test(last) && !/(?:ss|us|is)$/.test(last)) return 'some';
  return /^[aeiou]/i.test(name.trim()) ? 'an' : 'a';
}

/** A name that already starts with a determiner is a complete phrase and is never prefixed. */
export function hasLeadingDeterminer(name: string): boolean { return LEADING_DETERMINER.test(name.trim()); }

/** Prefix a bare item name with its indefinite article, unless it already carries a determiner. */
export function withArticle(name: string, article?: Article): string {
  if (hasLeadingDeterminer(name)) return name;
  const chosen = article ?? deriveArticle(name);
  return chosen ? `${chosen} ${name}` : name;
}

/** Does the raw wording before a token already supply a determiner or possessive? */
export function precededByDeterminer(before: string): boolean {
  const words = before.trimEnd().split(/\s+/).filter(Boolean);
  const last = words.at(-1)?.toLowerCase().replace(/^[("'“‘]+/, '') ?? '';
  if (!last || /[,;:.!?]["”’']*$/.test(last)) return false;
  if (DETERMINERS.has(last) || /(?:['’]s|\.possessive\})$/.test(last)) return true;
  const previous = words.at(-2)?.toLowerCase().replace(/^[("'“‘]+/, '');
  return !!previous && OPENING_DETERMINERS.has(previous) && !/[,;:.!?]$/.test(previous) && !['and', 'or', 'but'].includes(last);
}

/** True at the start of the text, after a sentence end (plus closing quotes), or after an opening quote. */
export function startsSentence(before: string): boolean {
  return /^\s*$/.test(before) || /[.!?]["”’']*\s+$/.test(before) || /(?:^|\s)["“‘]$/.test(before);
}

export function capitalizeFirst(text: string): string { return text ? text[0].toUpperCase() + text.slice(1) : text; }

/** A place title ("The Tundra") as it reads mid-sentence ("the Tundra"). */
export function inlineName(name: string): string { return name.replace(/^The /, 'the '); }
