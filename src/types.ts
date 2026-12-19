export type Currency = 'INR' | 'USD';

export type PetCategory = 'Dog' | 'Cat' | 'Bird' | 'Small Pet' | 'Aquatic' | 'Exotic' | 'Farm' | 'Insect';

export type ProductCategory =
  | 'Toys'
  | 'Leashes & Collars'
  | 'Food & Treats'
  | 'Beds & Habitat'
  | 'Grooming & Health'
  | 'Safety & Tech';

export type StarterTier = 'Mandatory Safety & Health' | 'Daily Care & Nutrition' | 'Enrichment & Comfort';

export interface MonthlyBreakdownItem {
  label: string;
  inr: number;
  usd: number;
}

export interface VaccinationItem {
  timing: string;
  vaccine: string;
  purpose: string;
}

export interface PetProfile {
  id: string;
  name: string;
  subtitle: string;
  category: PetCategory;
  imageUrl: string;
  /** Finer type inside the category, e.g. Cattle, Buffalo, Lizard, Beetle. Drives the Type filter. */
  group?: string;
  /** Breed facts shown as tiles, e.g. Origin, Milk yield, Temperament. */
  facts?: { label: string; value: string }[];
  accentColor: string;
  bgTint: string;
  tagline: string;
  lifespan: string;
  size: string;
  idealHome: string;
  caringLevel: {
    score: number; // 1-10
    label: string;
    summary: string;
  };
  attentionSpan: {
    score: number; // 1-10
    label: string;
    summary: string;
  };
  adorableFactor: {
    score: number; // 1-10
    label: string;
    summary: string;
  };
  careNeeded: {
    dailyHours: string;
    level: 'Low' | 'Moderate' | 'High' | 'Very High';
    summary: string;
    dailyRoutine: string[];
  };
  maintenanceLevel: {
    level: 'Low' | 'Moderate' | 'High';
    grooming: string;
    shedding: string;
    spaceNeeded: string;
    climateNotes: string;
  };
  monthlyMaintenance: {
    inrMin: number;
    inrMax: number;
    usdMin: number;
    usdMax: number;
    setupInr: number;
    setupUsd: number;
    firstYearMedicalInr: number;
    firstYearMedicalUsd: number;
    breakdown: MonthlyBreakdownItem[];
    emergencyBufferInr: number;
    emergencyBufferUsd: number;
  };
  vaccinations: {
    schedule: VaccinationItem[];
    dewormingNote: string;
    vetFrequency: string;
  };
  bestCaseScenarios: string[];
  worstCaseScenarios: string[];
  linkedProductIds: string[];
  matchingProfile: {
    allowedHomes: ('apartment' | 'bungalow' | 'studio')[];
    maxHoursAlone: number;
    minDailyMinutes: number;
    minBudgetTier: 'budget' | 'moderate' | 'premium';
    floorSensitivity: 'none' | 'balcony_net_needed' | 'lift_needed_high_floor' | 'ground_or_lift_strongly_preferred';
    kidFriendlyScore: number; // 1-10
    elderlyFriendlyScore: number; // 1-10
    soloOwnerFriendly: boolean;
    cleanlinessRequirement: 'strict' | 'moderate' | 'relaxed';
  };
}

export interface AffiliateProduct {
  id: string;
  name: string;
  petCategories: PetCategory[];
  category: ProductCategory;
  starterTier: StarterTier;
  priceInr: number;
  priceUsd: number;
  rating: number;
  merchant: string;
  destinationDomain: string;
  affiliateUrl: string;
  /** Optional product photo (served from /public). */
  imageUrl?: string;
  shortNote: string;
  whyEssential: string;
  featuredForPetIds: string[];
  badge?: string;
}

export interface QuizAnswers {
  identity: 'male' | 'female' | 'other';
  householdSize: '1' | '2' | '3-4' | '5+';
  householdMembers: 'adults_only' | 'young_kids' | 'elderly' | 'mixed_family';
  workStatus: 'wfh' | 'hybrid' | 'full_time_out' | 'student_flexible' | 'homemaker_retired';
  homeType: 'apartment' | 'bungalow' | 'studio';
  floorLevel: 'ground' | '1-3' | '4-10' | '11+';
  hasElevator: boolean;
  hasSafetySetup: boolean;
  dailyTimeMinutes: '15' | '45' | '90' | '120+';
  monthlyBudgetTier: 'budget' | 'moderate' | 'premium';
  cleanlinessTolerance: 'strict' | 'moderate' | 'relaxed';
}

export interface PetMatchResult {
  pet: PetProfile;
  score: number; // 0-100
  verdict: 'Ideal Deserve Match' | 'Good Fit With Care' | 'Stretch — Needs Adjustments' | 'Not Recommended Right Now';
  reasonsPositive: string[];
  warnings: string[];
  actionPlanToQualify: string[];
  sufferingRiskNote?: string;
}

export interface EditorialGuide {
  id: string;
  tag: string;
  readTime: string;
  title: string;
  hook: string;
  keyTakeaways: string[];
  relatedPetId: string;
  recommendedProductId: string;
}

export interface PartnerService {
  id: string;
  title: string;
  category: 'Pet Insurance' | '24/7 Tele-Vet' | 'Adoption & Foster';
  description: string;
  benefit: string;
  partnerName: string;
  destinationDomain: string;
  partnerUrl: string;
  badge: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  city: string;
  savedPersonalityId?: string;
  savedPersonalityPercent?: number;
}

export type CommunityTopic =
  | 'Floor & Home Tips'
  | 'Care & Vet Q&A'
  | 'Pet Training'
  | 'Daycare'
  | 'Personality Check'
  | 'Adopt & Foster';

export interface CommunityReply {
  id: string;
  authorName: string;
  authorBadge?: string;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorBadge?: string;
  city: string;
  communityGroup: string;
  topic: CommunityTopic;
  petId?: string;
  title: string;
  body: string;
  likes: number;
  likedByMe?: boolean;
  createdAt: string;
  replies: CommunityReply[];
}

export type EventCategory =
  | 'Meetup & Walks'
  | 'Pet Training'
  | 'Adoption & Foster'
  | 'Vet & Vaccines'
  | 'Daycare';

export interface PetEvent {
  id: string;
  title: string;
  city: string;
  venue: string;
  dateLabel: string;
  timeLabel: string;
  category: EventCategory;
  petFocus: string;
  description: string;
  hostName: string;
  entryFee: string;
  attendeesCount: number;
  rsvpedByMe?: boolean;
}
