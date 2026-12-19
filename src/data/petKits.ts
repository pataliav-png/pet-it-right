/**
 * Starter kits: a complete, pet-specific accessories checklist for every profile.
 *
 * Each pet gets 10–14 items picked by species, size, coat and needs (brachycephalic dogs get a
 * harness instead of a collar-only walk, long-haired cats a steel comb, tropical fish a heater,
 * reptiles the right heat/UVB, and so on). Links open an Amazon India search for the item.
 */
import type { PetProfile } from '../types';

export type KitTier = 'must' | 'daily' | 'fun';

export const KIT_TIERS: Array<{ id: KitTier; label: string; hint: string }> = [
  { id: 'must', label: 'Must-haves', hint: 'Get these before your pet comes home.' },
  { id: 'daily', label: 'Daily care', hint: 'Food, cleaning and grooming you will use every week.' },
  { id: 'fun', label: 'Fun & comfort', hint: 'Enrichment that keeps them happy and calm.' },
];

export type KitIcon =
  | 'home'
  | 'leash'
  | 'bowl'
  | 'food'
  | 'shield'
  | 'brush'
  | 'scissors'
  | 'bath'
  | 'bed'
  | 'toy'
  | 'carrier'
  | 'litter'
  | 'water'
  | 'heat'
  | 'light'
  | 'gauge'
  | 'plant'
  | 'pill'
  | 'trash'
  | 'tag';

export interface KitItem {
  id: string;
  name: string;
  why: string;
  tier: KitTier;
  icon: KitIcon;
  /** Typical price in India (₹). */
  priceInr: number;
  /** Amazon search phrase. */
  search: string;
}

export interface PetKit {
  petId: string;
  items: KitItem[];
  totalInr: number;
}

const item = (
  id: string,
  tier: KitTier,
  icon: KitIcon,
  name: string,
  why: string,
  priceInr: number,
  search = name
): KitItem => ({ id, tier, icon, name, why, priceInr, search });

/** Amazon India search link, tagged with the site's affiliate tag. */
export function kitItemUrl(it: KitItem, tag: string): string {
  const q = encodeURIComponent(it.search).replace(/%20/g, '+');
  return `https://www.amazon.in/s?k=${q}${tag ? `&tag=${encodeURIComponent(tag)}` : ''}`;
}

/** Largest number of kg (or g → kg) in a size string like "Large (27 – 36 kg)". */
function maxKg(size: string): number {
  const nums = (size.match(/[\d.,]+/g) || []).map((n) => parseFloat(n.replace(/,/g, '')));
  if (!nums.length) return 0;
  const m = Math.max(...nums);
  return /\bkg\b/i.test(size) ? m : /\bg\b/.test(size) ? m / 1000 : m;
}

const has = (id: string, list: string[]) => list.includes(id);

// ---------------------------------------------------------------------------
// Dogs
// ---------------------------------------------------------------------------

const DOUBLE_COAT = [
  'golden-retriever', 'labrador-retriever', 'german-shepherd', 'siberian-husky', 'samoyed', 'pomeranian-spitz',
  'indian-spitz', 'shiba-inu', 'pembroke-corgi', 'australian-shepherd', 'border-collie', 'saint-bernard', 'rottweiler',
];
const SILKY_COAT = ['maltese', 'yorkshire-terrier', 'lhasa-apso', 'cavalier-king-charles', 'cocker-spaniel', 'companion-small-dog'];
const CURLY_COAT = ['toy-poodle'];
const WIRE_COAT = ['miniature-schnauzer', 'jack-russell'];
const FLAT_FACE_DOG = ['pug', 'french-bulldog', 'boxer'];
const HIGH_ENERGY_DOG = [
  'border-collie', 'australian-shepherd', 'siberian-husky', 'beagle', 'jack-russell', 'dalmatian', 'mudhol-hound',
  'rajapalayam', 'labrador-retriever', 'german-shepherd', 'boxer', 'indie-dog', 'golden-retriever',
];
const SIGHTHOUND = ['mudhol-hound', 'rajapalayam'];

function dogKit(p: PetProfile): KitItem[] {
  const kg = maxKg(p.size);
  const band = kg <= 5 ? 'toy' : kg <= 12 ? 'small' : kg <= 25 ? 'medium' : kg <= 45 ? 'large' : 'giant';
  const bandLabel = { toy: 'XS', small: 'S', medium: 'M', large: 'L', giant: 'XL' }[band];
  const flat = has(p.id, FLAT_FACE_DOG);
  const out: KitItem[] = [];

  out.push(
    item('dog-harness', 'must', 'leash', `No-pull padded harness (${bandLabel}) + 6 ft leash`,
      flat
        ? 'Flat-faced breeds must never be walked on a neck collar alone; a harness protects the airway.'
        : 'Spreads pressure across the chest instead of the throat during leash training.',
      band === 'giant' ? 1800 : band === 'large' ? 1400 : 1000,
      `no pull dog harness ${bandLabel} size with leash`),
    item('dog-collar-tag', 'must', 'tag', 'Soft collar with engraved ID tag',
      SIGHTHOUND.includes(p.id)
        ? 'Sighthounds have narrow heads; a wide martingale-style collar stops slipping out.'
        : 'Your phone number on the dog is the fastest way home if they ever slip the leash.',
      450, SIGHTHOUND.includes(p.id) ? 'martingale collar dog' : 'dog collar with name tag engraved'),
    band === 'toy' || band === 'small'
      ? item('dog-carrier', 'must', 'carrier', 'Airline-style travel carrier', 'Safe vet trips and car rides for a small dog.', 1500, 'small dog travel carrier bag')
      : item('dog-crate', 'must', 'home', `Foldable wire crate (${bandLabel === 'XL' ? '48"' : bandLabel === 'L' ? '42"' : '36"'})`,
          'A crate is a safe den for house-training and travel; big enough to stand and turn around.',
          band === 'giant' ? 6500 : band === 'large' ? 5000 : 3800, `dog crate ${band === 'giant' ? '48 inch' : band === 'large' ? '42 inch' : '36 inch'}`),
    item('dog-bowls', 'must', 'bowl',
      flat ? 'Tilted stainless-steel bowls' : HIGH_ENERGY_DOG.includes(p.id) || band === 'large' || band === 'giant' ? 'Slow-feeder bowl + steel water bowl' : 'Stainless-steel food & water bowls',
      flat
        ? 'An angled bowl makes eating easier for short muzzles.'
        : band === 'large' || band === 'giant'
          ? 'Slows fast eaters, which lowers the risk of bloat in big, deep-chested dogs.'
          : 'Steel is easy to sterilise and does not hold bacteria like scratched plastic.',
      600, flat ? 'tilted dog bowl stainless steel' : 'slow feeder dog bowl'),
    item('dog-food', 'must', 'food',
      `${band === 'toy' || band === 'small' ? 'Small-breed' : band === 'medium' ? 'Medium-breed' : 'Large-breed'} puppy food`,
      band === 'large' || band === 'giant'
        ? 'Large-breed puppy formulas control calcium so joints grow at a healthy pace.'
        : 'Complete food sized for your dog’s mouth and metabolism.',
      band === 'giant' ? 3800 : band === 'large' ? 3200 : 2200,
      `${band === 'toy' || band === 'small' ? 'small breed' : band === 'medium' ? 'medium breed' : 'large breed'} puppy dry food`),
    item('dog-tick', 'must', 'shield', 'Tick & flea prevention (vet-advised)', 'Ticks spread serious blood parasites in India; prevention is cheaper than treatment.', 900, 'tick and flea spot on dog'),
  );

  // Coat care
  if (has(p.id, DOUBLE_COAT)) {
    out.push(item('dog-brush', 'daily', 'brush', 'Undercoat rake + slicker brush', 'Double coats shed heavily; never shave them, brush out the undercoat instead.', 900, 'undercoat rake slicker brush dog'));
  } else if (has(p.id, SILKY_COAT)) {
    out.push(item('dog-brush', 'daily', 'brush', 'Pin brush + steel detangling comb', 'Silky coats mat within days without line brushing.', 800, 'pin brush steel comb dog long hair'));
  } else if (has(p.id, CURLY_COAT)) {
    out.push(item('dog-brush', 'daily', 'brush', 'Slicker brush + greyhound comb', 'Curly coats don’t shed, so loose hair tangles near the skin.', 750, 'slicker brush greyhound comb poodle'));
  } else if (has(p.id, WIRE_COAT)) {
    out.push(item('dog-brush', 'daily', 'brush', 'Slicker brush + stripping comb', 'Keeps a wiry coat tidy between grooming trims.', 800, 'stripping comb terrier slicker brush'));
  } else {
    out.push(item('dog-brush', 'daily', 'brush', 'Rubber grooming glove', 'Lifts loose short hair and doubles as a massage.', 400, 'dog grooming glove rubber'));
  }
  out.push(
    item('dog-nails', 'daily', 'scissors', 'Nail clipper with safety guard', 'Long nails change how a dog walks and can cause joint pain.', 400, 'dog nail clipper safety guard'),
    item('dog-shampoo', 'daily', 'bath', 'Gentle dog shampoo (pH balanced)', 'Human shampoo dries out dog skin; bathe every 3–4 weeks.', 450, 'dog shampoo ph balanced'),
    item('dog-teeth', 'daily', 'pill', 'Dog toothbrush + enzymatic toothpaste', flat || band === 'toy' ? 'Small and flat-faced mouths crowd teeth, so tartar builds fast.' : 'Brushing a few times a week prevents painful dental disease.', 450, 'dog toothbrush enzymatic toothpaste'),
    item('dog-poop', 'daily', 'trash', 'Biodegradable poop bags + holder', 'Clean up on every walk; neighbours will thank you.', 350, 'biodegradable dog poop bags holder'),
    item('dog-treats', 'daily', 'food', 'Soft training treats', 'Tiny rewards make positive training quick.', 350, 'soft training treats dog'),
  );

  // Comfort and enrichment
  out.push(
    item('dog-bed', 'fun', 'bed',
      band === 'large' || band === 'giant' ? 'Orthopaedic memory-foam bed' : 'Bolster bed with washable cover',
      band === 'large' || band === 'giant' ? 'Supports heavy joints and elbows on hard tiled floors.' : 'A raised edge to curl up against feels safe.',
      band === 'giant' ? 3500 : band === 'large' ? 2800 : 1400,
      band === 'large' || band === 'giant' ? 'orthopedic dog bed large' : 'dog bolster bed washable'),
    item('dog-chew', 'fun', 'toy', `Durable rubber chew toy (${bandLabel})`, 'Safe chewing saves your furniture, especially while teething.', 600, `durable rubber chew toy dog ${bandLabel}`),
  );
  if (HIGH_ENERGY_DOG.includes(p.id)) {
    out.push(item('dog-puzzle', 'fun', 'toy', 'Puzzle feeder / snuffle mat', 'Busy brains are calmer; 10 minutes of sniffing tires them like a walk.', 700, 'snuffle mat dog puzzle feeder'));
  }
  if (has(p.id, DOUBLE_COAT) || flat || ['saint-bernard', 'siberian-husky', 'samoyed'].includes(p.id)) {
    out.push(item('dog-cool', 'fun', 'heat', 'Cooling gel mat', flat ? 'Flat-faced dogs overheat easily in Indian summers.' : 'Thick coats need a cool spot in Indian summers.', 900, 'dog cooling mat gel'));
  }
  return out;
}

// ---------------------------------------------------------------------------
// Cats
// ---------------------------------------------------------------------------

const LONG_HAIR_CAT = ['persian-cat', 'himalayan-cat', 'maine-coon', 'norwegian-forest-cat', 'birman', 'turkish-angora', 'fluffy-indoor-cat'];
const FLAT_FACE_CAT = ['persian-cat', 'himalayan-cat', 'exotic-shorthair'];
const HAIRLESS_CAT = ['sphynx-cat', 'devon-rex'];
const ACTIVE_CAT = ['bengal-cat', 'abyssinian', 'siamese-cat', 'indie-cat', 'devon-rex', 'turkish-angora', 'burmese-cat'];

function catKit(p: PetProfile): KitItem[] {
  const big = maxKg(p.size) >= 7 || ['maine-coon', 'norwegian-forest-cat'].includes(p.id);
  const out: KitItem[] = [
    item('cat-net', 'must', 'shield', 'Balcony & window safety net', 'Falls from high-rise balconies are a top cause of cat injuries in Indian cities.', 2200, 'cat safety net balcony'),
    item('cat-litter-box', 'must', 'litter', big ? 'Extra-large litter box' : 'Covered litter box with scoop', big ? 'Big cats need a box 1.5× their body length.' : 'One box per cat, plus one extra, keeps accidents away.', big ? 1800 : 1200, big ? 'extra large litter box cat' : 'covered litter box cat with scoop'),
    item('cat-litter', 'must', 'litter', 'Unscented clumping litter', 'Cats dislike strong perfumes; clumping makes daily scooping easy.', 700, 'unscented clumping cat litter'),
    item('cat-carrier', 'must', 'carrier', 'Hard-shell cat carrier', 'Top-loading carriers make vet visits much less stressful.', 1600, 'cat carrier hard top loading'),
    item('cat-food', 'must', 'food', 'Kitten food (wet + dry)', 'Wet food adds water to the diet, which protects kidneys.', 1800, 'kitten food wet dry'),
    item('cat-bowls', 'must', 'bowl', FLAT_FACE_CAT.includes(p.id) ? 'Shallow tilted bowls for flat faces' : 'Wide, shallow ceramic bowls', 'Wide bowls stop whisker fatigue and are easy to clean.', 600, FLAT_FACE_CAT.includes(p.id) ? 'tilted cat bowl flat face' : 'shallow ceramic cat bowl'),
    item('cat-fountain', 'daily', 'water', 'Cat water fountain', 'Running water tempts cats to drink more.', 1500, 'cat water fountain'),
  ];

  if (HAIRLESS_CAT.includes(p.id)) {
    out.push(
      item('cat-wipes', 'daily', 'bath', 'Gentle pet wipes + mild shampoo', 'Skin oils build up without fur; wipe weekly and bathe as needed.', 500, 'cat grooming wipes gentle'),
      item('cat-sweater', 'fun', 'bed', 'Soft cat sweater / heated pad', 'Little or no coat means they feel the AC cold.', 700, 'cat sweater soft'),
    );
  } else if (LONG_HAIR_CAT.includes(p.id)) {
    out.push(item('cat-comb', 'daily', 'brush', 'Steel comb + slicker brush', 'Long coats mat behind the ears and under the legs without daily combing.', 700, 'steel comb cat long hair slicker'));
  } else {
    out.push(item('cat-glove', 'daily', 'brush', 'Grooming glove', 'A weekly once-over cuts down hairballs and shedding.', 400, 'cat grooming glove'));
  }
  if (FLAT_FACE_CAT.includes(p.id)) {
    out.push(item('cat-eye', 'daily', 'bath', 'Tear-stain eye wipes', 'Flat-faced cats need eyes cleaned daily.', 450, 'cat eye wipes tear stain'));
  }
  out.push(
    item('cat-nails', 'daily', 'scissors', 'Cat nail clipper', 'Trim tips every 2–3 weeks to save furniture and skin.', 300, 'cat nail clipper'),
    item('cat-scratcher', 'fun', 'toy', 'Sisal scratching post', 'Scratching is instinct; give a better target than your sofa.', 900, 'sisal scratching post cat'),
    item('cat-tree', 'fun', 'home', big ? 'XL sturdy cat tree' : 'Cat tree with perch', big ? 'Large cats need a heavy base so the tree doesn’t wobble.' : 'Height makes cats feel safe and gives indoor exercise.', big ? 4800 : 2800, big ? 'large cat tree sturdy big cats' : 'cat tree with perch'),
    item('cat-wand', 'fun', 'toy', 'Feather wand toy', ACTIVE_CAT.includes(p.id) ? 'High-energy breeds need two 10-minute hunting sessions daily.' : 'Short play sessions prevent boredom and weight gain.', 350, 'feather wand cat toy'),
  );
  if (ACTIVE_CAT.includes(p.id)) {
    out.push(item('cat-puzzle', 'fun', 'toy', 'Treat puzzle feeder', 'Clever, active cats need food that makes them think.', 600, 'cat puzzle feeder'));
  } else {
    out.push(item('cat-bed', 'fun', 'bed', 'Cosy cave bed', 'A hidden nap spot reduces stress.', 900, 'cat cave bed'));
  }
  return out;
}

// ---------------------------------------------------------------------------
// Birds
// ---------------------------------------------------------------------------

function birdKit(p: PetProfile): KitItem[] {
  const id = p.id;
  if (id === 'fancy-pigeon') {
    return [
      item('pig-loft', 'must', 'home', 'Pigeon loft / large aviary', 'Needs a dry, airy space with a landing board.', 9000, 'pigeon loft cage'),
      item('pig-nest', 'must', 'home', 'Nest bowls + nest boxes', 'Every pair needs its own nest box.', 900, 'pigeon nest bowl'),
      item('pig-grain', 'must', 'food', 'Pigeon grain mix', 'A balanced seed and legume mix.', 900, 'pigeon feed grain mix'),
      item('pig-water', 'must', 'water', 'Pigeon drinker', 'A closed drinker stays clean.', 500, 'pigeon drinker'),
      item('pig-grit', 'daily', 'pill', 'Pigeon grit + minerals', 'Helps digestion and strong bones.', 400, 'pigeon grit minerals'),
      item('pig-bath', 'daily', 'bath', 'Bath pan', 'Pigeons love baths; it keeps feathers in condition.', 500, 'pigeon bath pan'),
      item('pig-perch', 'daily', 'home', 'Box perches', 'Each bird likes its own perch spot.', 800, 'pigeon box perch'),
      item('pig-carrier', 'fun', 'carrier', 'Pigeon carrier basket', 'For vet trips and shows.', 1200, 'pigeon carrier basket'),
      item('pig-shield', 'fun', 'shield', 'Poultry vitamins (vet-advised)', 'Extra support during moult and breeding.', 450, 'pigeon vitamins'),
      item('pig-clean', 'fun', 'trash', 'Loft scraper + bird-safe disinfectant', 'Weekly cleaning prevents respiratory disease.', 600, 'bird safe disinfectant cage cleaner'),
    ];
  }

  const finch = ['zebra-finch', 'society-finch', 'canary'].includes(id);
  const large = id === 'african-grey';
  const medium = ['indian-ringneck', 'sun-conure'].includes(id);
  const out: KitItem[] = [];
  if (finch) {
    out.push(
      item('bird-cage', 'must', 'home', 'Long flight cage (horizontal)', 'Finches and canaries exercise by flying side to side, not climbing.', 4500, 'finch flight cage large'),
      item('bird-seed', 'must', 'food', id === 'canary' ? 'Canary seed mix' : 'Finch seed mix', 'The right seed size for tiny beaks.', 500, id === 'canary' ? 'canary seed mix' : 'finch seed mix'),
      item('bird-millet', 'daily', 'food', 'Millet sprays', 'A favourite treat and a natural foraging activity.', 300, 'millet spray birds'),
    );
  } else {
    out.push(
      item('bird-cage', 'must', 'home', large ? 'Large parrot cage (1 m+ wide)' : medium ? 'Medium parrot cage' : 'Wide budgie/parrotlet cage',
        large ? 'Big parrots need room to fully open their wings.' : 'Bar spacing must be narrow enough that a head cannot get stuck.',
        large ? 14000 : medium ? 7000 : 4000, large ? 'large parrot cage african grey' : medium ? 'medium parrot cage conure' : 'budgie cage wide'),
      item('bird-pellets', 'must', 'food', 'Pellets + seed mix', 'Seeds alone lack vitamins; pellets should be most of the diet.', large ? 1800 : 900, large ? 'african grey pellets' : 'parrot pellets small'),
      item('bird-shred', 'fun', 'toy', 'Shreddable foraging toys', 'Parrots are smart; without shredding they pluck their own feathers.', 700, 'parrot shredding foraging toys'),
    );
    if (large || medium) {
      out.push(item('bird-stand', 'fun', 'home', 'Play stand / perch tree', 'Daily time outside the cage builds your bond.', 3500, 'parrot play stand'));
    }
  }
  out.push(
    item('bird-perches', 'must', 'home', 'Natural wood perches (mixed sizes)', 'Varied widths exercise feet and prevent sores.', 600, 'natural wood perches birds'),
    item('bird-cups', 'must', 'bowl', 'Stainless-steel food & water cups', 'Easy to wash daily and tough on beaks.', 450, 'stainless steel bird cups'),
    item('bird-cuttle', 'daily', 'pill', 'Cuttlebone + mineral block', 'Calcium for bones and beak trimming.', 250, 'cuttlebone mineral block birds'),
    item('bird-bath', 'daily', 'bath', 'Clip-on bird bath', 'Bathing keeps feathers clean in dry and hot weather.', 400, 'bird bath clip on cage'),
    item('bird-clean', 'daily', 'trash', 'Bird-safe cage cleaner', 'Bird lungs are delicate; never use strong sprays or non-stick fumes.', 450, 'bird safe cage cleaner'),
    item('bird-cover', 'fun', 'bed', 'Breathable cage cover', 'Signals bedtime for 10–12 hours of sleep.', 700, 'bird cage cover'),
    item('bird-carrier', 'fun', 'carrier', 'Small bird travel carrier', 'Safe vet trips.', 1200, 'bird travel carrier'),
  );
  if (!finch) out.push(item('bird-lamp', 'fun', 'light', 'Full-spectrum bird lamp', 'Indoor birds miss sunlight, which helps vitamin D.', 1800, 'full spectrum bird lamp'));
  return out;
}

// ---------------------------------------------------------------------------
// Small pets
// ---------------------------------------------------------------------------

function smallPetKit(p: PetProfile): KitItem[] {
  const id = p.id;
  const rabbit = ['house-rabbit', 'holland-lop', 'lionhead-rabbit'].includes(id);
  if (rabbit) {
    return [
      item('rab-pen', 'must', 'home', 'Indoor exercise pen (x-pen)', 'Rabbits need floor space to run, not a small hutch.', 3200, 'rabbit exercise pen indoor'),
      item('rab-litter', 'must', 'litter', 'Large litter tray + paper litter', 'Rabbits litter-train easily; avoid clumping cat litter.', 900, 'rabbit litter tray paper litter'),
      item('rab-hay', 'must', 'food', 'Timothy hay (bulk)', 'Hay should be 80% of the diet for teeth and gut health.', 1200, 'timothy hay rabbit'),
      item('rab-pellets', 'must', 'food', 'Plain timothy pellets', 'Only a small daily portion; skip muesli mixes.', 800, 'timothy pellets rabbit'),
      item('rab-rack', 'must', 'bowl', 'Hay feeder + heavy ceramic bowl', 'Keeps hay clean and the bowl from being tipped.', 600, 'hay feeder rabbit'),
      item('rab-water', 'must', 'water', 'Water bowl + backup bottle', 'Rabbits drink more from a bowl than a bottle.', 450, 'rabbit water bowl'),
      item('rab-proof', 'daily', 'shield', 'Cord protectors (bunny-proofing)', 'Rabbits chew cables; protect wires before free-roam time.', 600, 'cable protector rabbit chew'),
      item(id === 'lionhead-rabbit' ? 'rab-comb' : 'rab-brush', 'daily', 'brush', id === 'lionhead-rabbit' ? 'Steel comb for the mane' : 'Soft rabbit brush', id === 'lionhead-rabbit' ? 'The woolly mane mats and can cause dangerous hairballs.' : 'Brushing during moult prevents fur blockages.', 400, id === 'lionhead-rabbit' ? 'steel comb rabbit long hair' : 'rabbit brush soft'),
      item('rab-nails', 'daily', 'scissors', 'Small-animal nail clipper', 'Trim every 4–6 weeks.', 300, 'small animal nail clipper'),
      item('rab-hide', 'fun', 'home', 'Wooden hideout', 'A prey animal feels safe with a place to hide.', 900, 'rabbit wooden hideout'),
      item('rab-chew', 'fun', 'toy', 'Apple-wood chews & willow balls', 'Teeth grow all their life; chewing keeps them short.', 400, 'apple wood chew rabbit willow ball'),
      item('rab-carrier', 'fun', 'carrier', 'Small-pet carrier', 'Safe vet trips.', 1200, 'rabbit carrier'),
      item('rab-cool', 'fun', 'heat', 'Granite cooling tile', 'Rabbits get heatstroke above 30 °C.', 500, 'granite cooling tile pet'),
    ];
  }
  if (id === 'guinea-pig') {
    return [
      item('gp-cage', 'must', 'home', 'Large C&C cage (7.5 sq ft+)', 'Guinea pigs need floor space, and always a friend.', 4000, 'guinea pig cage large'),
      item('gp-bed', 'must', 'litter', 'Fleece liners or paper bedding', 'Soft, absorbent and kind to feet.', 1200, 'guinea pig fleece liner'),
      item('gp-hay', 'must', 'food', 'Timothy hay (bulk)', 'Unlimited hay keeps teeth and gut healthy.', 1200, 'timothy hay guinea pig'),
      item('gp-pellets', 'must', 'food', 'Vitamin C-fortified pellets', 'Guinea pigs can’t make their own vitamin C.', 900, 'guinea pig pellets vitamin c'),
      item('gp-water', 'must', 'water', 'Drip-free water bottle', 'Fresh water always available.', 450, 'small animal water bottle'),
      item('gp-rack', 'daily', 'bowl', 'Hay rack + heavy bowl', 'Keeps hay off the floor.', 500, 'guinea pig hay rack'),
      item('gp-nails', 'daily', 'scissors', 'Small-animal nail clipper', 'Nails curl if left untrimmed.', 300, 'small animal nail clipper'),
      item('gp-brush', 'daily', 'brush', 'Soft brush', 'Weekly grooming and a health check.', 300, 'guinea pig brush'),
      item('gp-hide', 'fun', 'home', 'Two hideys / tunnels', 'One hide per pig stops squabbles.', 700, 'guinea pig hideout tunnel'),
      item('gp-chew', 'fun', 'toy', 'Chew sticks', 'Wears down ever-growing teeth.', 300, 'guinea pig chew sticks'),
      item('gp-carrier', 'fun', 'carrier', 'Small-pet carrier', 'Safe vet trips.', 1100, 'small pet carrier'),
    ];
  }
  if (id === 'ferret') {
    return [
      item('fer-cage', 'must', 'home', 'Multi-level ferret cage', 'Ferrets climb and need 4+ hours out of the cage daily.', 7500, 'ferret cage multi level'),
      item('fer-food', 'must', 'food', 'High-protein ferret food', 'Ferrets are carnivores; they can’t digest plant-based food.', 2200, 'ferret food'),
      item('fer-litter', 'must', 'litter', 'Corner litter pan + paper pellets', 'Ferrets back into corners to go.', 900, 'ferret litter pan corner'),
      item('fer-water', 'must', 'water', 'Water bottle + heavy bowl', 'Stays put when they play.', 500, 'ferret water bottle'),
      item('fer-harness', 'must', 'leash', 'Ferret harness & leash', 'Outdoor time must be on a harness.', 700, 'ferret harness leash'),
      item('fer-proof', 'daily', 'shield', 'Baby gates & cable covers', 'Ferrets squeeze into tiny gaps and chew rubber.', 1200, 'baby safety gate cable cover'),
      item('fer-nails', 'daily', 'scissors', 'Nail clipper', 'Trim every two weeks.', 300, 'small animal nail clipper'),
      item('fer-ear', 'daily', 'bath', 'Pet ear cleaner', 'Ferret ears build up wax quickly.', 450, 'pet ear cleaner'),
      item('fer-hammock', 'fun', 'bed', 'Hammocks & sleep sack', 'Ferrets sleep 14+ hours in snug spots.', 800, 'ferret hammock sleep sack'),
      item('fer-tunnel', 'fun', 'toy', 'Play tunnels & tough toys', 'Burrowing and chasing are a big part of their day.', 700, 'ferret tunnel toy'),
      item('fer-carrier', 'fun', 'carrier', 'Small-pet carrier', 'Safe vet trips.', 1200, 'ferret carrier'),
    ];
  }
  if (id === 'chinchilla') {
    return [
      item('chin-cage', 'must', 'home', 'Tall multi-level cage with ledges', 'Chinchillas jump vertically; avoid plastic they can chew.', 8000, 'chinchilla cage tall'),
      item('chin-cool', 'must', 'heat', 'Granite cooling slab + AC room', 'Chinchillas overheat above 25 °C, so cooling is a must in India.', 800, 'granite cooling slab chinchilla'),
      item('chin-dust', 'must', 'bath', 'Dust-bath house + chinchilla dust', 'They bathe in dust, never in water.', 1200, 'chinchilla dust bath house'),
      item('chin-hay', 'must', 'food', 'Timothy hay', 'Unlimited hay protects teeth and gut.', 1200, 'timothy hay'),
      item('chin-pellets', 'must', 'food', 'Chinchilla pellets', 'Plain pellets; avoid sugary mixes.', 900, 'chinchilla pellets'),
      item('chin-water', 'daily', 'water', 'Glass water bottle', 'They chew plastic bottles.', 500, 'glass water bottle small pet'),
      item('chin-wheel', 'fun', 'toy', 'Large solid wheel (38 cm)', 'Lots of night-time energy to burn.', 2800, 'chinchilla wheel solid large'),
      item('chin-chew', 'fun', 'toy', 'Pumice & wood chews', 'Teeth grow constantly.', 400, 'chinchilla chew pumice'),
      item('chin-hide', 'fun', 'home', 'Wooden hideout', 'A safe place to nap during the day.', 900, 'chinchilla wooden house'),
      item('chin-carrier', 'fun', 'carrier', 'Small-pet carrier', 'Safe vet trips.', 1100, 'small pet carrier'),
    ];
  }

  // Hamsters, gerbils, mice, rats, degus
  const syrian = id === 'syrian-hamster';
  const rat = id === 'fancy-rat';
  const degu = id === 'degu';
  const sandBath = ['dwarf-hamster', 'gerbil', 'degu', 'syrian-hamster'].includes(id);
  const out: KitItem[] = [
    rat || degu
      ? item('sp-cage', 'must', 'home', rat ? 'Tall multi-level rat cage' : 'Tall metal degu cage', rat ? 'Rats are climbers and live in groups of 2+.' : 'Degus chew through plastic; choose all-metal.', 6500, rat ? 'rat cage multi level' : 'degu cage metal')
      : item('sp-cage', 'must', 'home', `Large bin cage (${syrian ? '100' : '80'} cm+ floor)`, 'Bigger floor space means less stress and bar-biting.', syrian ? 4500 : 3500, 'large hamster cage 100 cm'),
    item('sp-bedding', 'must', 'litter', id === 'gerbil' || id.includes('hamster') ? 'Paper bedding (deep, 20 cm+)' : 'Paper bedding', id === 'gerbil' || id.includes('hamster') ? 'Deep bedding lets them dig natural burrows.' : 'Dust-free and absorbent.', 900, 'paper bedding small animal'),
    item('sp-food', 'must', 'food', rat ? 'Rat lab blocks' : degu ? 'Degu pellets (sugar-free)' : id === 'gerbil' ? 'Gerbil food mix' : id === 'fancy-mouse' ? 'Mouse food mix' : 'Hamster food mix', degu ? 'Degus are prone to diabetes, so no sugar or fruit.' : 'A complete mix made for this species.', 600, rat ? 'rat food blocks' : degu ? 'degu food' : `${id === 'gerbil' ? 'gerbil' : id === 'fancy-mouse' ? 'mouse' : 'hamster'} food mix`),
    item('sp-water', 'must', 'water', 'Drip-free water bottle', 'Fresh water always available.', 350, 'small animal water bottle'),
    item('sp-hide', 'must', 'home', 'Multi-chamber hide', 'Prey animals need dark, safe spots.', 600, 'hamster multi chamber hide'),
  ];
  if (!rat) {
    out.push(item('sp-wheel', 'fun', 'toy', `Solid wheel (${syrian ? '28' : degu ? '30' : '20'} cm+)`, 'A too-small wheel bends the spine; solid tracks protect feet.', syrian || degu ? 1400 : 900, `solid wheel ${syrian ? '28 cm' : degu ? '30 cm' : '20 cm'} hamster`));
  } else {
    out.push(item('sp-hammock', 'fun', 'bed', 'Hammocks & ropes', 'Rats love climbing and napping up high together.', 600, 'rat hammock'));
  }
  if (sandBath) out.push(item('sp-sand', 'daily', 'bath', degu ? 'Chinchilla dust bath' : 'Sand bath + reptile sand', 'They clean their fur by rolling in sand.', 450, degu ? 'chinchilla dust' : 'hamster sand bath'));
  if (degu) out.push(item('sp-hay', 'daily', 'food', 'Timothy hay', 'Unlimited hay keeps degu teeth and gut healthy.', 800, 'timothy hay'));
  out.push(
    item('sp-chew', 'daily', 'toy', 'Wooden chews', 'Rodent teeth never stop growing.', 300, 'hamster wooden chew'),
    item('sp-scatter', 'fun', 'toy', 'Forage mix & cardboard tubes', 'Scatter-feeding makes them search like in the wild.', 300, 'small animal forage mix'),
    item('sp-carrier', 'fun', 'carrier', 'Small travel carrier', 'Safe vet trips.', 700, 'hamster travel carrier'),
  );
  return out;
}

// ---------------------------------------------------------------------------
// Aquatic
// ---------------------------------------------------------------------------

function aquaticKit(p: PetProfile): KitItem[] {
  const id = p.id;
  if (id === 'koi') {
    return [
      item('koi-pond', 'must', 'home', 'Pond liner (1,000 L+ pond)', 'Koi grow to 60 cm+ and need a real pond, not a tank.', 9000, 'pond liner'),
      item('koi-filter', 'must', 'gauge', 'Pond pump + bio-filter', 'Koi produce a lot of waste; strong filtration is essential.', 8000, 'pond filter pump koi'),
      item('koi-uv', 'must', 'light', 'UV clarifier', 'Stops green water from algae.', 3500, 'pond uv clarifier'),
      item('koi-air', 'must', 'water', 'Air pump + air stones', 'Hot Indian summers drop oxygen levels in ponds.', 1800, 'pond air pump'),
      item('koi-cond', 'must', 'bath', 'Water conditioner (dechlorinator)', 'Tap water chlorine burns fish gills.', 500, 'water conditioner dechlorinator pond'),
      item('koi-test', 'daily', 'gauge', 'Water test kit', 'Ammonia and nitrite spikes are invisible but deadly.', 1800, 'pond water test kit'),
      item('koi-food', 'daily', 'food', 'Koi pellets (floating)', 'Floating food lets you check everyone is eating.', 900, 'koi food pellets floating'),
      item('koi-net', 'daily', 'shield', 'Pond net cover', 'Keeps herons, cats and leaves out.', 1200, 'pond net cover'),
      item('koi-thermo', 'daily', 'gauge', 'Pond thermometer', 'Feed less when water is very hot or cold.', 300, 'pond thermometer'),
      item('koi-plants', 'fun', 'plant', 'Water lilies & shade plants', 'Shade keeps the pond cooler and fish calmer.', 1500, 'water lily plant pond'),
      item('koi-landing', 'fun', 'shield', 'Soft koi landing net', 'For safe health checks.', 800, 'koi net'),
    ];
  }

  const tropical = id !== 'fancy-goldfish';
  const nano = ['cherry-shrimp', 'planted-betta-aquascape'].includes(id);
  const big = ['oscar-fish', 'fancy-goldfish'].includes(id);
  const tall = id === 'freshwater-angelfish';
  const tank = id === 'oscar-fish' ? '280 L (75 gal)' : id === 'fancy-goldfish' ? '150 L' : tall ? '150 L tall' : nano ? '40 L (10 gal)' : '75 L (20 gal)';
  const food =
    id === 'cherry-shrimp' ? 'Shrimp food + blanched veg' :
    id === 'corydoras' ? 'Sinking wafers' :
    id === 'oscar-fish' ? 'Large cichlid pellets' :
    id === 'fancy-goldfish' ? 'Sinking goldfish pellets' :
    id === 'planted-betta-aquascape' ? 'Betta pellets' : 'Quality micro-pellets & flakes';

  const out: KitItem[] = [
    item('aq-tank', 'must', 'home', `${tank} aquarium + lid`, big ? 'These fish grow large and messy; small tanks poison them slowly.' : 'A stable volume of water is easier to keep healthy.', id === 'oscar-fish' ? 16000 : big || tall ? 9000 : nano ? 3500 : 5500, `aquarium ${tank.split(' ')[0]} with lid`),
    item('aq-filter', 'must', 'gauge',
      id === 'cherry-shrimp' ? 'Sponge filter + air pump' : big ? 'Canister filter (rated 2× tank)' : id === 'planted-betta-aquascape' ? 'Gentle-flow filter' : 'Hang-on-back filter',
      id === 'cherry-shrimp' ? 'Shrimp babies get sucked into normal filters.' : id === 'planted-betta-aquascape' ? 'Bettas have long fins and hate strong currents.' : 'Biological filtration turns waste into safer compounds.',
      big ? 6500 : 1800, id === 'cherry-shrimp' ? 'sponge filter air pump' : big ? 'canister filter aquarium' : 'hang on back filter aquarium'),
  ];
  if (tropical) out.push(item('aq-heater', 'must', 'heat', 'Adjustable aquarium heater', 'Tropical fish need 24–28 °C, even in an AC room.', 1200, 'aquarium heater adjustable'));
  out.push(
    item('aq-cond', 'must', 'bath', 'Water conditioner (dechlorinator)', 'Treat every bucket of tap water before it goes in.', 450, 'aquarium water conditioner'),
    item('aq-test', 'must', 'gauge', 'Liquid water test kit', 'Cycle the tank for 4–6 weeks before adding fish; this kit tells you when it’s ready.', 2200, 'aquarium liquid test kit'),
    item('aq-substrate', 'must', 'plant', id === 'corydoras' ? 'Smooth sand substrate' : nano || id === 'neon-tetra' ? 'Planted-tank soil' : 'Rounded gravel', id === 'corydoras' ? 'Cory barbels get damaged on sharp gravel.' : 'The base for plants and good bacteria.', 900, id === 'corydoras' ? 'aquarium sand' : nano ? 'aquarium plant soil' : 'aquarium gravel'),
    item('aq-food', 'daily', 'food', food, 'Feed only what is eaten in 2 minutes.', 450, food),
    item('aq-siphon', 'daily', 'trash', 'Gravel vacuum / siphon', 'Weekly 20–30% water changes keep fish healthy.', 600, 'aquarium gravel siphon'),
    item('aq-thermo', 'daily', 'gauge', 'Digital thermometer', 'Spot heater failures early.', 350, 'aquarium digital thermometer'),
    item('aq-net', 'daily', 'shield', 'Soft fish net', 'For gentle moving and cleaning.', 200, 'aquarium fish net'),
    item('aq-light', 'fun', 'light', 'LED aquarium light (timer)', id === 'neon-tetra' ? 'Neons prefer dim light; use a low setting.' : 'Steady day and night cycles reduce stress and algae.', 1800, 'aquarium led light timer'),
  );
  if (id !== 'oscar-fish' && id !== 'fancy-goldfish') {
    out.push(item('aq-plants', 'fun', 'plant', id === 'cherry-shrimp' ? 'Java moss & floating plants' : 'Live plants (anubias, java fern)', 'Plants soak up waste and give fish cover.', 900, id === 'cherry-shrimp' ? 'java moss live' : 'anubias java fern live plant'));
  } else {
    out.push(item('aq-decor', 'fun', 'home', 'Large smooth rocks & driftwood', 'Big fish rearrange décor; choose heavy, smooth pieces.', 1500, 'aquarium driftwood large'));
  }
  if (id === 'planted-betta-aquascape') {
    out.push(item('aq-leaves', 'fun', 'plant', 'Indian almond leaves', 'Tannins soften water and calm bettas.', 300, 'indian almond leaves betta'));
  }
  return out;
}

// ---------------------------------------------------------------------------
// Exotics
// ---------------------------------------------------------------------------

function exoticKit(p: PetProfile): KitItem[] {
  const id = p.id;
  const thermostat = item('ex-stat', 'must', 'gauge', 'Thermostat for heat source', 'Without one, heaters can burn your pet.', 1600, 'reptile thermostat');
  const gauge = item('ex-gauge', 'must', 'gauge', 'Digital thermometer + hygrometer', 'Heat and humidity are the most common things that go wrong.', 500, 'reptile thermometer hygrometer digital');
  const calcium = item('ex-calc', 'daily', 'pill', 'Calcium + D3 supplement', 'Prevents metabolic bone disease.', 700, 'reptile calcium d3');
  const tongs = item('ex-tongs', 'daily', 'food', 'Feeding tongs', 'Keeps fingers out of the strike zone.', 300, 'reptile feeding tongs');

  switch (id) {
    case 'leopard-gecko':
      return [
        item('lg-tank', 'must', 'home', '90 × 45 cm terrarium', 'Room for a warm side and a cool side.', 7500, 'reptile terrarium 90 cm'),
        item('lg-heat', 'must', 'heat', 'Heat mat or deep heat projector', 'Geckos digest food using belly heat.', 1500, 'reptile heat mat'),
        thermostat, gauge,
        item('lg-hides', 'must', 'home', '3 hides (warm, cool, moist)', 'The moist hide helps them shed cleanly.', 1200, 'reptile hide cave'),
        item('lg-sub', 'must', 'plant', 'Slate tile / bioactive soil', 'Avoid loose sand; it can be swallowed.', 900, 'reptile slate tile substrate'),
        calcium,
        item('lg-insects', 'daily', 'food', 'Live insects (dubia, mealworms) + dish', 'Gut-load insects 24 hours before feeding.', 600, 'mealworm dish reptile'),
        item('lg-water', 'daily', 'water', 'Shallow water dish', 'Fresh water daily.', 300, 'reptile water dish shallow'),
        item('lg-light', 'fun', 'light', 'Low-level UVB (optional)', 'Low UVB helps activity and health.', 1800, 'low uvb reptile light'),
        item('lg-decor', 'fun', 'plant', 'Climbing rocks & fake plants', 'Gives cover and exercise.', 900, 'reptile decor rocks plants'),
      ];
    case 'crested-gecko':
      return [
        item('cg-tank', 'must', 'home', 'Tall 45 × 45 × 60 cm terrarium', 'Crested geckos are tree-dwellers and climb up.', 7000, 'tall reptile terrarium 45x45x60'),
        gauge,
        item('cg-mist', 'must', 'water', 'Pressure misting bottle', 'Mist morning and evening for 60–80% humidity.', 700, 'reptile mister bottle'),
        item('cg-food', 'must', 'food', 'Complete crested gecko diet (CGD)', 'A powdered fruit diet mixed with water.', 1200, 'crested gecko diet'),
        item('cg-sub', 'must', 'plant', 'Coco fibre substrate', 'Holds humidity.', 600, 'coco fibre reptile substrate'),
        item('cg-ledge', 'daily', 'bowl', 'Magnetic feeding ledge', 'Geckos eat up high, not on the floor.', 600, 'gecko feeding ledge'),
        calcium,
        item('cg-vines', 'fun', 'plant', 'Branches, vines & cork bark', 'Lots of climbing and hiding spots.', 1500, 'reptile vines cork bark'),
        item('cg-plants', 'fun', 'plant', 'Live pothos plants', 'Helps humidity and cover.', 500, 'pothos plant'),
        item('cg-light', 'fun', 'light', 'Low-heat LED light', 'Day and night cycle without overheating; they dislike temperatures above 27 °C.', 1500, 'terrarium led light'),
      ];
    case 'bearded-dragon':
    case 'blue-tongued-skink':
      return [
        item('bd-tank', 'must', 'home', '120 × 60 × 60 cm vivarium', 'Adults need a large floor area.', 14000, 'vivarium 120 cm reptile'),
        item('bd-uvb', 'must', 'light', 'T5 UVB tube (10–12%)', 'Without UVB they can’t use calcium and bones go soft.', 3500, 't5 uvb reptile 12%'),
        item('bd-bask', 'must', 'heat', 'Basking lamp + dimmer', `A ${id === 'bearded-dragon' ? '40 °C' : '35 °C'} basking spot powers digestion.`, 1500, 'reptile basking lamp'),
        thermostat, gauge,
        item('bd-sub', 'must', 'plant', id === 'bearded-dragon' ? 'Tile or soil/sand mix' : 'Deep cypress mulch', id === 'bearded-dragon' ? 'Avoid loose calcium sand.' : 'Skinks love to burrow.', 1200, id === 'bearded-dragon' ? 'reptile substrate tile' : 'cypress mulch reptile'),
        item('bd-hide', 'must', 'home', 'Large hide + basking platform', 'Somewhere to warm up and somewhere to hide.', 1500, 'reptile basking platform hide'),
        calcium,
        item('bd-food', 'daily', 'food', id === 'bearded-dragon' ? 'Live insects + leafy greens' : 'Omnivore mix: greens, protein, insects', 'A varied diet; dust with calcium.', 900, id === 'bearded-dragon' ? 'dubia roaches bearded dragon' : 'blue tongue skink food'),
        item('bd-bowls', 'daily', 'bowl', 'Heavy food & water dishes', 'Won’t tip over.', 500, 'reptile food dish heavy'),
        tongs,
        item('bd-enrich', 'fun', 'toy', 'Climbing branches & dig box', 'Enrichment for curious lizards.', 900, 'reptile climbing branch'),
      ];
    case 'ball-python':
    case 'corn-snake':
      return [
        item('sn-tank', 'must', 'home', id === 'ball-python' ? '120 × 60 cm PVC enclosure' : '90 × 45 cm secure terrarium', 'Snakes are escape artists; locking lids are a must.', id === 'ball-python' ? 15000 : 8000, id === 'ball-python' ? 'pvc reptile enclosure 120' : 'snake terrarium lockable'),
        item('sn-heat', 'must', 'heat', 'Heat mat or radiant heat panel', 'Warm side around 31 °C for digestion.', 1800, 'reptile heat panel'),
        thermostat, gauge,
        item('sn-hides', 'must', 'home', 'Two snug hides (warm & cool)', 'Snakes feel secure when their body touches the walls.', 1000, 'snake hide cave'),
        item('sn-sub', 'must', 'plant', id === 'ball-python' ? 'Coconut husk substrate' : 'Aspen shavings', id === 'ball-python' ? 'Holds the 60%+ humidity ball pythons need.' : 'Lets corn snakes burrow.', 900, id === 'ball-python' ? 'coconut husk reptile' : 'aspen snake bedding'),
        item('sn-water', 'daily', 'water', 'Large, heavy water bowl', 'Big enough to soak in before shedding.', 600, 'large reptile water bowl'),
        item('sn-food', 'daily', 'food', 'Frozen-thawed rodents (sized)', 'Safer than live prey, which can bite.', 900, 'frozen mice reptile'),
        tongs,
        item('sn-decor', 'fun', 'plant', 'Branches & fake foliage', 'Cover reduces stress and gives climbing.', 1000, 'reptile fake plants branches'),
      ];
    case 'hermanns-tortoise':
    case 'russian-tortoise':
      return [
        item('tt-table', 'must', 'home', 'Tortoise table (120 × 60 cm) or outdoor pen', 'Glass tanks overheat and stress tortoises; use an open table.', 8000, 'tortoise table'),
        item('tt-uvb', 'must', 'light', 'UVB + basking lamp', 'Vital for shell and bone growth indoors.', 3500, 'tortoise uvb basking lamp'),
        thermostat,
        item('tt-sub', 'must', 'plant', 'Topsoil + play sand mix', 'Lets them dig, which they love to do.', 800, 'tortoise substrate soil'),
        item('tt-hide', 'must', 'home', 'Cool hide', 'A shady retreat.', 900, 'tortoise hide'),
        item('tt-water', 'daily', 'water', 'Shallow water dish', 'Shallow enough to stand in safely.', 400, 'tortoise water dish shallow'),
        item('tt-food', 'daily', 'food', 'Weeds, grasses & tortoise pellets', 'High-fibre leaves; no fruit or protein.', 700, 'tortoise food pellets'),
        calcium,
        item('tt-slate', 'daily', 'bowl', 'Flat slate feeding stone', 'Wears down beak and nails naturally.', 400, 'slate feeding dish tortoise'),
        item('tt-plants', 'fun', 'plant', 'Edible plants (hibiscus, dandelion)', 'Natural grazing enrichment.', 500, 'hibiscus plant'),
      ];
    case 'whites-tree-frog':
      return [
        item('fr-tank', 'must', 'home', 'Tall 45 × 45 × 60 cm terrarium', 'Tree frogs climb and need height.', 7000, 'tall terrarium frog'),
        item('fr-dechlor', 'must', 'bath', 'Water dechlorinator', 'Frogs absorb water through their skin; chlorine harms them.', 450, 'water dechlorinator amphibian'),
        gauge,
        item('fr-water', 'must', 'water', 'Large shallow water dish', 'For soaking every night.', 500, 'reptile water dish large'),
        item('fr-sub', 'must', 'plant', 'Coco fibre + sphagnum moss', 'Holds humidity.', 600, 'sphagnum moss coco fibre'),
        item('fr-mist', 'daily', 'water', 'Misting bottle', 'Mist with dechlorinated water daily.', 500, 'mister bottle terrarium'),
        item('fr-food', 'daily', 'food', 'Live crickets / roaches', 'Dust with calcium twice a week.', 600, 'live crickets feeder'),
        calcium,
        item('fr-plants', 'fun', 'plant', 'Branches, broad-leaf plants & cork', 'Cover and perches for sleeping.', 1200, 'terrarium plants branches'),
        item('fr-light', 'fun', 'light', 'Low-level UVB light', 'Supports bone health.', 1800, 'low uvb light amphibian'),
      ];
    case 'land-hermit-crab':
      return [
        item('hc-tank', 'must', 'home', '75 L glass tank + lid', 'A lid holds the 75%+ humidity they need to breathe.', 4500, 'glass terrarium 75 litre'),
        item('hc-sub', 'must', 'plant', 'Deep sand + coco fibre (15 cm)', 'Crabs bury themselves to moult safely.', 900, 'hermit crab substrate sand coco'),
        item('hc-water', 'must', 'water', 'Fresh + saltwater pools', 'They need both, deep enough to submerge.', 600, 'hermit crab water dish'),
        item('hc-salt', 'must', 'bath', 'Marine aquarium salt + dechlorinator', 'Table salt is not safe.', 700, 'marine salt aquarium'),
        item('hc-heat', 'must', 'heat', 'Heat mat on the tank side + thermostat', 'Keeps 24–28 °C.', 1600, 'reptile heat mat thermostat'),
        gauge,
        item('hc-shells', 'daily', 'home', 'Spare shells (various openings)', 'Crabs fight without the next size up to move into.', 600, 'hermit crab shells'),
        item('hc-food', 'daily', 'food', 'Varied crab food + cuttlebone', 'Variety and calcium for healthy moults.', 500, 'hermit crab food'),
        item('hc-climb', 'fun', 'toy', 'Cork bark & climbing nets', 'Crabs love to climb at night.', 800, 'cork bark climbing'),
      ];
    case 'pygmy-hedgehog':
      return [
        item('hh-cage', 'must', 'home', 'Large solid-floor cage (100 cm+)', 'Hedgehogs roam several km a night.', 5000, 'hedgehog cage large'),
        item('hh-wheel', 'must', 'toy', 'Solid 30 cm wheel', 'Mesh wheels injure feet.', 1600, 'hedgehog wheel solid 30 cm'),
        item('hh-heat', 'must', 'heat', 'Ceramic heater + thermostat (AC rooms)', 'Below 22 °C they can slip into deadly hibernation.', 2200, 'ceramic heat emitter thermostat'),
        item('hh-food', 'must', 'food', 'High-protein insectivore food', 'Plus mealworms as treats.', 1500, 'hedgehog food'),
        item('hh-bed', 'must', 'litter', 'Fleece liners / paper bedding', 'Safe for small feet.', 900, 'fleece cage liner'),
        item('hh-hide', 'daily', 'home', 'Igloo hide + snuggle sack', 'They sleep all day in a dark spot.', 700, 'hedgehog snuggle sack'),
        item('hh-water', 'daily', 'water', 'Heavy water bowl', 'Easier to drink from than a bottle.', 300, 'small animal water bowl heavy'),
        item('hh-nails', 'daily', 'scissors', 'Small nail clipper', 'Trim during a foot bath.', 300, 'small animal nail clipper'),
        item('hh-toys', 'fun', 'toy', 'Tunnels & dig box', 'Natural foraging and burrowing.', 600, 'hedgehog tunnel toy'),
      ];
    case 'sugar-glider':
      return [
        item('sg-cage', 'must', 'home', 'Tall glider cage (90 cm high+)', 'Gliders leap and glide; height beats floor space.', 7500, 'sugar glider cage tall'),
        item('sg-pouch', 'must', 'bed', 'Sleeping pouch + bonding pouch', 'They sleep all day and bond by being carried.', 800, 'sugar glider pouch'),
        item('sg-diet', 'must', 'food', 'Glider diet (HPW/BML) + insects', 'A specialist diet; wrong food causes bone disease.', 1500, 'sugar glider food'),
        item('sg-calc', 'must', 'pill', 'Glider calcium & vitamins', 'Fills the gaps in a captive diet.', 700, 'sugar glider vitamins calcium'),
        item('sg-wheel', 'must', 'toy', 'Glider-safe wheel (no axle)', 'Axles catch long tails.', 2000, 'sugar glider wheel safe'),
        item('sg-bowls', 'daily', 'bowl', 'Elevated food & water cups', 'Gliders eat up high.', 500, 'sugar glider feeding cup'),
        item('sg-vines', 'fun', 'plant', 'Vines, branches & ropes', 'Lots to climb and leap between.', 900, 'sugar glider vines'),
        item('sg-forage', 'fun', 'toy', 'Foraging toys', 'Busy minds at night.', 600, 'sugar glider foraging toy'),
        item('sg-carrier', 'fun', 'carrier', 'Small travel cage', 'Safe vet trips.', 1200, 'sugar glider travel cage'),
      ];
    default:
      return [
        item('ex-tank', 'must', 'home', 'Species-appropriate enclosure', 'Size and shape depend on the species; check the care guide.', 7000, `${p.name} enclosure`),
        gauge, thermostat, calcium,
      ];
  }
}

// ---------------------------------------------------------------------------
// Farm animals
// ---------------------------------------------------------------------------

function farmKit(p: PetProfile): KitItem[] {
  const shared = [
    item('farm-vet', 'must', 'shield', 'Livestock first-aid kit', 'Wound spray, bandages and a thermometer for small emergencies before the vet arrives.', 1200, 'livestock first aid kit'),
    item('farm-deworm', 'daily', 'pill', 'Dewormer (vet-advised) + tick spray', 'Grazing animals pick up worms and ticks all year in India.', 900, 'livestock dewormer tick spray'),
  ];
  switch (p.id) {
    case 'backyard-chicken':
      return [
      item('chk-coop', 'must', 'home', 'Predator-proof coop with run', 'Mongooses, dogs and birds of prey are the biggest threat; use welded mesh.', 18000, 'chicken coop with run'),
      item('chk-nest', 'must', 'home', 'Nesting boxes + straw bedding', 'One box per 3–4 hens keeps eggs clean.', 1500, 'chicken nesting box'),
      item('chk-feed', 'must', 'food', 'Layer feed', 'Balanced protein for laying hens.', 1600, 'layer feed chicken'),
      item('chk-feeder', 'must', 'bowl', 'Hanging feeder', 'Keeps feed dry and off the floor.', 900, 'hanging chicken feeder'),
      item('chk-water', 'must', 'water', 'Nipple / cup waterer', 'Clean water all day, even in summer heat.', 900, 'chicken nipple waterer'),
      item('chk-grit', 'daily', 'pill', 'Grit + oyster shell', 'Grit helps digestion; oyster shell gives calcium for strong shells.', 600, 'oyster shell grit chicken'),
      item('chk-perch', 'daily', 'home', 'Wide roosting perch', 'Hens sleep on flat, wide perches.', 600, 'chicken roosting perch'),
      item('chk-dust', 'daily', 'bath', 'Dust-bath tub + sand', 'Dust baths control mites naturally.', 500, 'chicken dust bath'),
      item('chk-mite', 'daily', 'shield', 'Mite & lice powder (vet-advised)', 'Check under wings monthly.', 450, 'poultry mite powder'),
      item('chk-scrap', 'fun', 'toy', 'Treat ball / scratch grains', 'Foraging keeps the flock busy and calm.', 400, 'chicken treat ball'),
      item('chk-shade', 'fun', 'heat', 'Shade net for the run', 'Chickens overheat fast in Indian summers.', 1200, 'shade net green'),
    ];
    case 'cow':
      return [
        item('cow-shed', 'must', 'home', 'Covered shed with rubber floor mat', 'A dry, non-slip floor prevents hoof and udder problems.', 25000, 'cow mat rubber'),
        item('cow-trough', 'must', 'bowl', 'Feed trough + water trough', 'Cows drink 50–80 litres a day; keep water clean and always full.', 4500, 'cattle water trough'),
        item('cow-fodder', 'must', 'food', 'Green fodder + dry straw supply', 'The bulk of the diet; plan a steady supply all year.', 5000, 'chaff cutter fodder'),
        item('cow-feed', 'must', 'food', 'Cattle feed + mineral mixture', 'Minerals prevent fertility and bone problems.', 2500, 'cattle mineral mixture'),
        item('cow-rope', 'must', 'leash', 'Soft halter & tethering rope', 'For safe handling and vet visits.', 600, 'cow halter rope'),
        item('cow-brush', 'daily', 'brush', 'Cattle grooming brush', 'Removes dirt and ticks, and cows love it.', 500, 'cattle grooming brush'),
        item('cow-milk', 'daily', 'bath', 'Steel milking bucket + teat dip', 'Clean milking prevents mastitis.', 1500, 'stainless steel milking bucket'),
        item('cow-fan', 'fun', 'heat', 'Shed fan / mister', 'Cooling keeps cows comfortable in summer.', 3000, 'shed fan cattle'),
        item('cow-lick', 'fun', 'food', 'Mineral lick block', 'Cows love to lick it between meals.', 400, 'mineral lick block cattle'),
        ...shared,
      ];
    case 'horse':
      return [
        item('hs-stable', 'must', 'home', 'Stable with rubber mats + bedding', 'Soft, dry bedding protects legs and hooves.', 30000, 'horse stable mat'),
        item('hs-tack', 'must', 'leash', 'Head collar + lead rope', 'Everyday handling and tying up.', 1500, 'horse head collar lead rope'),
        item('hs-saddle', 'must', 'leash', 'Fitted saddle, pad & bridle', 'A badly fitting saddle causes back pain; get it fitted.', 25000, 'horse saddle set'),
        item('hs-hay', 'must', 'food', 'Good hay + horse feed', 'Horses need forage all day to avoid colic.', 9000, 'horse feed'),
        item('hs-water', 'must', 'water', 'Large water bucket / trough', 'Horses drink 30–50 L a day.', 1500, 'horse water bucket'),
        item('hs-groom', 'daily', 'brush', 'Grooming kit + hoof pick', 'Pick hooves daily and brush before riding.', 1500, 'horse grooming kit hoof pick'),
        item('hs-fly', 'daily', 'shield', 'Fly spray + fly mask', 'Flies are a constant summer irritation.', 1200, 'horse fly mask spray'),
        item('hs-helmet', 'daily', 'shield', 'Riding helmet (for you)', 'Never ride without one.', 3500, 'riding helmet'),
        item('hs-lick', 'fun', 'food', 'Salt lick + treats', 'Salt replaces what they sweat out.', 500, 'horse salt lick'),
        item('hs-toy', 'fun', 'toy', 'Stable toy / hay net', 'Slow feeding keeps them busy and calm.', 900, 'horse hay net'),
        ...shared,
      ];
    case 'goat':
    case 'sheep': {
      const goat = p.id === 'goat';
      return [
        item('gs-shelter', 'must', 'home', 'Raised slatted shelter', goat ? 'Goats hate wet ground; a raised floor keeps hooves healthy.' : 'Keeps the flock dry and safe at night.', 12000, 'goat shed raised platform'),
        item('gs-fence', 'must', 'shield', goat ? 'Tall, sturdy goat fencing' : 'Woven-wire fencing', goat ? 'Goats climb and squeeze; 1.2 m+ fencing is a must.' : 'Keeps the flock in and stray dogs out.', 9000, goat ? 'goat fence wire mesh' : 'sheep fence woven wire'),
        item('gs-feeder', 'must', 'bowl', 'Hay rack + feed trough', 'Keeps fodder off the ground and clean.', 1500, 'goat hay feeder'),
        item('gs-water', 'must', 'water', 'Water trough', 'Fresh water all day.', 900, 'goat water trough'),
        item('gs-feed', 'must', 'food', goat ? 'Goat feed + mineral mix' : 'Sheep feed + mineral mix (no copper)', goat ? 'Grain ration plus minerals for healthy kids and milk.' : 'Sheep are poisoned by too much copper; use a sheep-only mix.', 1500, goat ? 'goat feed mineral mixture' : 'sheep mineral mix'),
        item('gs-hoof', 'daily', 'scissors', 'Hoof trimmers', 'Trim every 6–8 weeks to prevent lameness.', 700, 'goat hoof trimmer'),
        item('gs-brush', 'daily', 'brush', goat ? 'Grooming brush' : 'Hand shears or shearing service', goat ? 'Brushing helps you spot ticks early.' : 'Woolly sheep must be shorn before summer.', goat ? 400 : 2500, goat ? 'goat grooming brush' : 'sheep shears'),
        item('gs-collar', 'daily', 'tag', 'Collars + ID tags', 'Easy handling and identification.', 500, 'goat collar'),
        item('gs-toy', 'fun', goat ? 'toy' : 'home', goat ? 'Climbing platform / spools' : 'Shade sail for the paddock', goat ? 'Goats love to climb and play king of the castle.' : 'Shade keeps the flock cool in summer.', 2000, goat ? 'goat climbing platform' : 'shade sail'),
        ...shared,
      ];
    }
    case 'duck':
      return [
        item('dk-house', 'must', 'home', 'Predator-proof duck house', 'Ducks sleep on the floor and must be locked in at night.', 8000, 'duck house'),
        item('dk-pool', 'must', 'bath', 'Kiddie pool or small pond', 'Ducks need water to clean their eyes, nostrils and feathers.', 2500, 'kiddie pool'),
        item('dk-water', 'must', 'water', 'Deep drinker', 'Deep enough to dunk the whole bill.', 700, 'duck waterer'),
        item('dk-feed', 'must', 'food', 'Duck / waterfowl feed + niacin', 'Ducklings need extra niacin for strong legs.', 1200, 'duck feed'),
        item('dk-feeder', 'must', 'bowl', 'Feeder', 'Keeps feed out of the mud.', 600, 'poultry feeder'),
        item('dk-straw', 'daily', 'litter', 'Straw bedding', 'Ducks are wet; change bedding often.', 500, 'straw bedding'),
        item('dk-grit', 'daily', 'pill', 'Grit + oyster shell', 'Digestion and strong eggshells.', 400, 'oyster shell grit poultry'),
        item('dk-greens', 'fun', 'food', 'Duckweed & peas treats', 'Healthy treats they forage for in water.', 300, 'duck treats'),
        item('dk-shade', 'fun', 'heat', 'Shade net', 'Shade for hot afternoons.', 1200, 'shade net green'),
        ...shared,
      ];
    case 'pig':
      return [
        item('pg-shelter', 'must', 'home', 'Insulated pig shelter + straw', 'A dry, shaded house to sleep in.', 9000, 'pig shelter'),
        item('pg-fence', 'must', 'shield', 'Strong low fencing', 'Pigs push and dig under weak fences.', 8000, 'hog wire fence'),
        item('pg-bowls', 'must', 'bowl', 'Heavy rubber feed & water bowls', 'Pigs flip light bowls.', 1200, 'rubber feed bowl heavy'),
        item('pg-feed', 'must', 'food', 'Mini-pig pellets (measured)', 'Pigs overeat; weighed meals prevent obesity.', 2500, 'mini pig food'),
        item('pg-harness', 'must', 'leash', 'Pig harness & lead', 'For walks and vet visits.', 900, 'pig harness'),
        item('pg-wallow', 'daily', 'bath', 'Wallow tub / sprinkler', 'Pigs can’t sweat; they cool off in mud or water.', 1500, 'garden sprinkler'),
        item('pg-hoof', 'daily', 'scissors', 'Hoof trimmers', 'Trim every few months.', 700, 'hoof trimmer'),
        item('pg-sun', 'daily', 'heat', 'Pet-safe sunscreen + skin oil', 'Light-skinned pigs sunburn easily.', 600, 'pet safe sunscreen'),
        item('pg-root', 'fun', 'toy', 'Rooting box & treat ball', 'Rooting is their favourite thing; give them a place for it.', 900, 'treat ball large'),
        ...shared,
      ];
    default:
      return shared;
  }
}

const cache = new Map<string, PetKit>();

/** The starter kit for one pet. */
export function getPetKit(pet: PetProfile): PetKit {
  const hit = cache.get(pet.id);
  if (hit) return hit;
  const items =
    pet.category === 'Dog' ? dogKit(pet) :
    pet.category === 'Cat' ? catKit(pet) :
    pet.category === 'Bird' ? birdKit(pet) :
    pet.category === 'Small Pet' ? smallPetKit(pet) :
    pet.category === 'Aquatic' ? aquaticKit(pet) :
    pet.category === 'Farm' ? farmKit(pet) :
    exoticKit(pet);
  const order: Record<KitTier, number> = { must: 0, daily: 1, fun: 2 };
  items.sort((a, b) => order[a.tier] - order[b.tier]);
  const kit = { petId: pet.id, items, totalInr: items.reduce((s, i) => s + i.priceInr, 0) };
  cache.set(pet.id, kit);
  return kit;
}
