import { PetCategory, PetProfile, VaccinationItem } from '../../types';

/**
 * Compact profile spec. `build()` expands it into a full PetProfile, filling the
 * vaccine schedule, deworming note, vet frequency and linked gear from
 * per-species defaults so the 60 extra profiles stay consistent.
 */
type Level = PetProfile['careNeeded']['level'];
type Home = PetProfile['matchingProfile']['allowedHomes'][number];
type Floor = PetProfile['matchingProfile']['floorSensitivity'];
type Budget = PetProfile['matchingProfile']['minBudgetTier'];
type Clean = PetProfile['matchingProfile']['cleanlinessRequirement'];

export interface PetSpec {
  id: string;
  name: string;
  subtitle: string;
  category: PetCategory;
  /** Defaults to /images/pets/<id>.jpg */
  imageUrl?: string;
  /** Type within the category (Cattle, Buffalo, Lizard…). */
  group?: string;
  /** [label, value] breed facts. */
  facts?: Array<[string, string]>;
  tagline: string;
  lifespan: string;
  size: string;
  idealHome: string;
  /** [score 1-10, label, summary] */
  caring: [number, string, string];
  attention: [number, string, string];
  adorable: [number, string, string];
  care: { hours: string; level: Level; summary: string; routine: string[] };
  maint: { level: 'Low' | 'Moderate' | 'High'; grooming: string; shedding: string; space: string; climate: string };
  /** INR: monthly min, monthly max, one-time setup, first-year medical, emergency buffer */
  cost: [number, number, number, number, number];
  /** [label, INR per month] */
  breakdown: Array<[string, number]>;
  best: string[];
  worst: string[];
  match: {
    homes: Home[];
    alone: number;
    minutes: number;
    budget: Budget;
    floor: Floor;
    kids: number;
    elderly: number;
    solo: boolean;
    clean: Clean;
  };
  /** Optional overrides of the species defaults. */
  vaccines?: VaccinationItem[];
  deworming?: string;
  vet?: string;
  products?: string[];
}

const DOG_VACCINES: VaccinationItem[] = [
  { timing: '6–8 Weeks', vaccine: 'DHPPi (1st Dose)', purpose: 'Distemper, Hepatitis, Parvovirus, Parainfluenza' },
  { timing: '10–12 Weeks', vaccine: 'DHPPi Booster + Leptospirosis', purpose: 'Core viral + waterborne bacterial protection' },
  { timing: '14–16 Weeks', vaccine: 'Anti-Rabies (1st Dose) + DHPPi Final', purpose: 'Mandatory rabies immunity & full puppy series' },
  { timing: 'Annual Booster', vaccine: '9-in-1 / DHPPi-L + Anti-Rabies', purpose: 'Yearly immunity maintenance' },
];

const CAT_VACCINES: VaccinationItem[] = [
  { timing: '8 Weeks', vaccine: 'CRP / FVRCP (1st Dose)', purpose: 'Feline Panleukopenia, Calicivirus, Rhinotracheitis' },
  { timing: '12 Weeks', vaccine: 'CRP Booster + Anti-Rabies', purpose: 'Full core immunity' },
  { timing: '16 Weeks', vaccine: 'Final Kitten Booster (if started early)', purpose: 'Complete maternal antibody handoff' },
  { timing: 'Annual / 1–3 Yrs', vaccine: 'CRP + Anti-Rabies Booster', purpose: 'Lifelong protection even for indoor cats' },
];

const BIRD_VACCINES: VaccinationItem[] = [
  { timing: 'Adoption / Day 7', vaccine: 'Avian Quarantine & Psittacosis Screen', purpose: 'Birds do not get dog/cat vaccines; wellness screening is essential' },
  { timing: 'Annual', vaccine: 'Avian Vet Weight, Beak & Gram Stain Check', purpose: 'Catches hidden bacterial/fungal infections early' },
];

const SMALL_VACCINES: VaccinationItem[] = [
  { timing: 'Adoption / Week 1', vaccine: 'Exotic Vet Health Check (No Routine Vaccines)', purpose: 'Checks teeth, skin, breathing and weight on day one' },
  { timing: 'Every 6–12 Months', vaccine: 'Teeth, Weight & Skin Check', purpose: 'Small mammals hide illness until it is advanced' },
];

const AQUA_VACCINES: VaccinationItem[] = [
  { timing: 'Before Day 1', vaccine: '4-Week Nitrogen Cycle (No Vaccines)', purpose: 'Builds beneficial bacteria so ammonia never poisons fish' },
  { timing: 'Weekly', vaccine: 'Water Parameter Test (Ammonia/Nitrite = 0)', purpose: 'Clean water prevents most fin rot & fungal disease' },
];

const EXOTIC_VACCINES: VaccinationItem[] = [
  { timing: 'Adoption / Day 7', vaccine: 'Exotic Fecal Parasite Check', purpose: 'Reptiles & amphibians do not take mammal vaccines; screening prevents weight loss' },
  { timing: 'Annual', vaccine: 'Exotic Vet Wellness & Bone/Shed Check', purpose: 'Catches Metabolic Bone Disease and husbandry problems early' },
];

const FARM_VACCINES: VaccinationItem[] = [
  { timing: 'Arrival / Week 1', vaccine: 'Livestock Vet Check + Deworming', purpose: 'Screens for parasites and illness before joining the herd or flock' },
  { timing: 'As Per Local Schedule', vaccine: 'Species Vaccines (FMD, PPR, Ranikhet, etc.)', purpose: 'Government vet hospitals often vaccinate livestock free or cheaply' },
  { timing: 'Every 3–6 Months', vaccine: 'Deworming + Tick Control', purpose: 'Grazing animals pick up worms and ticks constantly' },
];

const INSECT_VACCINES: VaccinationItem[] = [
  { timing: 'Before Day 1', vaccine: 'Set Up & Stabilise the Enclosure (No Vaccines)', purpose: 'Insects need the right heat, humidity and food plants before they arrive' },
  { timing: 'Weekly', vaccine: 'Mould, Mite & Moult Check', purpose: 'Mould, mites and failed moults are the main health problems in insects' },
];

const DEFAULTS: Record<PetCategory, { vaccines: VaccinationItem[]; deworming: string; vet: string; products: string[] }> = {
  Dog: {
    vaccines: DOG_VACCINES,
    deworming: 'Every 2 weeks until 3 months, monthly until 6 months, then every 3 months for life.',
    vet: 'Annual wellness exam + quarterly parasite check',
    products: ['prod-dog-harness', 'prod-dog-chain-collar', 'prod-dog-kong-toy', 'prod-dog-kibble', 'prod-dog-ortho-bed'],
  },
  Cat: {
    vaccines: CAT_VACCINES,
    deworming: 'Every 3 months indoors; monthly if exposed to balconies/insects.',
    vet: 'Annual wellness + kidney/hydration check after age 8',
    products: ['prod-cat-litter-box', 'prod-cat-balcony-net', 'prod-cat-tree', 'prod-cat-wand-toy', 'prod-cat-fountain'],
  },
  Bird: {
    vaccines: BIRD_VACCINES,
    deworming: 'Only if advised by an avian vet based on a fecal test — never dose blindly.',
    vet: 'Annual avian checkup (requires an avian-specialist vet)',
    products: ['prod-bird-flight-cage', 'prod-bird-foraging-toys', 'prod-bird-pellets', 'prod-cat-balcony-net'],
  },
  'Small Pet': {
    vaccines: SMALL_VACCINES,
    deworming: 'Fecal screen with an exotic vet; never use dog/cat flea products unless the vet approves.',
    vet: 'Every 6–12 months with an exotic-savvy vet',
    products: ['prod-hamster-wheel', 'prod-hamster-paper-bedding', 'prod-amz-smallpet-bottle'],
  },
  Aquatic: {
    vaccines: AQUA_VACCINES,
    deworming: 'Quarantine new fish, plants and snails for 2 weeks before adding them.',
    vet: 'Managed via water testing & aquarium-safe medications when needed',
    products: ['prod-aqua-tank-kit', 'prod-aqua-test-kit'],
  },
  Exotic: {
    vaccines: EXOTIC_VACCINES,
    deworming: 'Only treat parasites under an exotic vet prescription.',
    vet: 'Annual exotic checkup (confirm an exotic vet exists locally!)',
    products: ['prod-exotic-terrarium', 'prod-exotic-uvb-calcium'],
  },
  Insect: {
    vaccines: INSECT_VACCINES,
    deworming: 'No deworming. Quarantine new insects for 2 weeks and remove uneaten food daily to stop mould and mites.',
    vet: 'No routine vet visits; an exotic vet can advise on colony problems',
    products: [],
  },
  Farm: {
    vaccines: FARM_VACCINES,
    deworming: 'Every 3–6 months, based on a fecal test by a livestock vet.',
    vet: 'Livestock vet every 6 months (government veterinary hospitals help with vaccines)',
    products: [],
  },
};

/** Rough INR → USD for the price toggle. */
const usd = (inr: number) => Math.max(1, Math.round(inr / 70));

export function build(s: PetSpec): PetProfile {
  const d = DEFAULTS[s.category];
  const [inrMin, inrMax, setupInr, medInr, bufferInr] = s.cost;
  return {
    id: s.id,
    name: s.name,
    subtitle: s.subtitle,
    category: s.category,
    imageUrl: s.imageUrl ?? `/images/pets/${s.id}.jpg`,
    ...(s.group ? { group: s.group } : {}),
    ...(s.facts ? { facts: s.facts.map(([label, value]) => ({ label, value })) } : {}),
    accentColor: '#1F6FD6',
    bgTint: '#EEF5FD',
    tagline: s.tagline,
    lifespan: s.lifespan,
    size: s.size,
    idealHome: s.idealHome,
    caringLevel: { score: s.caring[0], label: s.caring[1], summary: s.caring[2] },
    attentionSpan: { score: s.attention[0], label: s.attention[1], summary: s.attention[2] },
    adorableFactor: { score: s.adorable[0], label: s.adorable[1], summary: s.adorable[2] },
    careNeeded: { dailyHours: s.care.hours, level: s.care.level, summary: s.care.summary, dailyRoutine: s.care.routine },
    maintenanceLevel: {
      level: s.maint.level,
      grooming: s.maint.grooming,
      shedding: s.maint.shedding,
      spaceNeeded: s.maint.space,
      climateNotes: s.maint.climate,
    },
    monthlyMaintenance: {
      inrMin,
      inrMax,
      usdMin: usd(inrMin),
      usdMax: usd(inrMax),
      setupInr,
      setupUsd: usd(setupInr),
      firstYearMedicalInr: medInr,
      firstYearMedicalUsd: usd(medInr),
      breakdown: s.breakdown.map(([label, inr]) => ({ label, inr, usd: usd(inr) })),
      emergencyBufferInr: bufferInr,
      emergencyBufferUsd: usd(bufferInr),
    },
    vaccinations: {
      schedule: s.vaccines ?? d.vaccines,
      dewormingNote: s.deworming ?? d.deworming,
      vetFrequency: s.vet ?? d.vet,
    },
    bestCaseScenarios: s.best,
    worstCaseScenarios: s.worst,
    linkedProductIds: s.products ?? d.products,
    matchingProfile: {
      allowedHomes: s.match.homes,
      maxHoursAlone: s.match.alone,
      minDailyMinutes: s.match.minutes,
      minBudgetTier: s.match.budget,
      floorSensitivity: s.match.floor,
      kidFriendlyScore: s.match.kids,
      elderlyFriendlyScore: s.match.elderly,
      soloOwnerFriendly: s.match.solo,
      cleanlinessRequirement: s.match.clean,
    },
  };
}
