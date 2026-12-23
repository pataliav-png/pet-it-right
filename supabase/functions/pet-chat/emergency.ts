/**
 * Spots possible pet emergencies without any AI, so the "contact a vet now" message always comes first,
 * even when the AI is slow or down. Shared by the website and the pet-chat function.
 * It is deliberately cautious: a false alarm is better than a missed emergency.
 */
const TOXIN =
  '(chocolate|cocoa|grapes?|raisins?|sultanas?|xylitol|onions?|garlic|rat (poison|bait|kill)|poison|pesticide|insecticide|antifreeze|bleach|detergent|phenyl|lil(y|ies)|oleander|sago|paracetamol|acetaminophen|crocin|dolo|ibuprofen|brufen|aspirin|diclofenac|naproxen|pain ?killers?|tablets?|pills?|medicines?|batter(y|ies)|magnets?|needle|socks?|bone stuck)';

const PATTERNS: RegExp[] = [
  /\bpoison(ed|ing)\b/,
  new RegExp(`\\b(ate|eaten|eating|swallow(ed|ing)?|licked|drank|chewed|got into|ingested|consumed|kha (liya|gaya|li))\\b.{0,60}\\b${TOXIN}\\b`),
  new RegExp(`\\b${TOXIN}\\b.{0,30}\\b(kha (liya|gaya|li)|was eaten|swallowed)\\b`),
  /\b(seizures?|seizing|convuls\w*|having a fit|fitting|daura)\b/,
  /\b(can'?t|cannot|can not|unable to|not able to|trouble|difficulty|struggl\w+( to| with)?|hard to|not|stopped|isn'?t|problem) (breath(e|ing)?)\b/,
  /\b(gasping|chok(ing|ed)|suffocat\w*|blue (gums|tongue)|pale gums|white gums|saans)\b/,
  /\b(bleeding (a lot|heavily|badly|non ?stop|won'?t stop)|(heavy|heavily|severe|lots of|a lot of|won'?t stop|uncontroll\w+) (bleeding|blood)|vomiting blood|blood(y)? (vomit|in (his|her|its|the) vomit)|khoon)\b/,
  /\b(collapsed?|collapsing|unconscious|passed out|fainted|unresponsive|not responding|not waking|won'?t wake|behosh)\b/,
  /\b(can'?t|cannot|can not|unable to|not able to|trouble|straining to|struggling to|hasn'?t|has not|not|difficulty|stopped) (been )?(pee(d|ing)?|urinat\w+|pass(ing|ed)? urine|wee)\b/,
  /\b(hit by|run over by|knocked by) (a |an |the )?(car|bike|vehicle|truck|bus|scooter|auto)\b/,
  /\b(fell|fallen|jumped) (from|off|out of) .{0,30}\b(balcony|floor|window|roof|terrace|building|storey|story)\b/,
  /\b(snake ?bit(e|ten)|bitten by a snake|electrocut\w*|electric shock|heat ?stroke|drown(ed|ing)|broken (leg|bone|back)|bloated and|swollen (belly|stomach|abdomen)|eye popped|paraly[sz]ed|can'?t (stand|get up|move)|not moving)\b/,
  /\b(face|throat|muzzle) (is )?swell(ing|ed)|swollen (face|throat)\b/,
];

export function looksLikeEmergency(text: string): boolean {
  const t = text.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
  return PATTERNS.some((p) => p.test(t));
}

export const EMERGENCY_MESSAGE =
  'This could be an emergency. Contact a vet now. Call your nearest vet or 24-hour animal hospital before doing anything else, and don’t give any medicine or home remedy unless the vet tells you to.';
