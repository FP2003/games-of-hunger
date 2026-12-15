import { describe, expect, it } from 'vitest';
import { defaultContentPack } from '../../src/content';

const bloodbath = defaultContentPack.events.filter(t => /^opening-bloodbath-[123]$/.test(t.id));

describe('improvised weapon wording', () => {
  it('opening bloodbath variants never let the killer keep the improvised weapon', () => {
    expect(bloodbath).toHaveLength(3);
    const keeps = /\b(keeps?|takes?|claims?|pockets?|retains?|carries off|collects?)\b[^.;]{0,25}\b(the |a |that )?(sharpened scrap|scrap|iron bar|bar)\b/i;
    for (const template of bloodbath.slice(0, 2)) {
      for (const text of template.variants) {
        expect(text, `${template.id}: ${text}`).not.toMatch(keeps);
        // Each variant must show what happens to the object.
        expect(text, `${template.id}: ${text}`).toMatch(/\b(drops?|dropped|left|leaves? the|leaves it|abandon\w*|snaps?|splinters?|bends?|bent|flings?|thrown|aside|clatters away|falls?|fall|slips?|shoves? the bar|stays|stay|lodged|buried|breaks?)\b/i);
        expect(text, `${template.id}: ${text}`).toContain('{item}');
      }
    }
  });

  it('wording that arms an actor with a weapon comes with an effect that provides one', () => {
    const arms = /\b(gives?|giving|arms?) \{actor\.name\} (a|an|the) (\w+ )?(weapon|blade|knife|spear)\b|\bkeeps? the (weapon|knife|spear|blade)\b(?! stowed| in hand)/i;
    const provides = (t: typeof defaultContentPack.events[number]) => t.effects.some(e => ['createItem', 'acquireItem', 'transferItem'].includes(e.kind))
      || t.conditions.some(c => c.kind === 'item' && c.exists !== false);
    const offenders = defaultContentPack.events.filter(t => !provides(t) && t.variants.some(v => arms.test(v))).map(t => t.id);
    expect(offenders).toEqual([]);
  });
});
