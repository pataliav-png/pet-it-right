import type { LucideIcon } from 'lucide-react';
import {
  Baby,
  Briefcase,
  Building,
  Building2,
  Clock,
  Clock3,
  Coffee,
  GraduationCap,
  Heart,
  Home,
  HousePlus,
  Laptop,
  Repeat,
  Sofa,
  Sparkles,
  Timer,
  User,
  UserRound,
  Users,
  UsersRound,
  Wallet,
  Wind,
} from 'lucide-react';
import { Currency, QuizAnswers } from '../../types';

export interface QuizOption<V extends string = string> {
  value: V;
  label: string;
  hint?: string;
  icon: LucideIcon;
}

export type SingleKey = Exclude<keyof QuizAnswers, 'hasElevator' | 'hasSafetySetup'>;

export interface QuizQuestion {
  key: SingleKey;
  title: string;
  helper: string;
  options: (currency: Currency) => QuizOption[];
  /** Extra yes/no toggles shown under the options. */
  toggles?: Array<{ key: 'hasElevator' | 'hasSafetySetup'; label: string; hint: string }>;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    key: 'identity',
    title: 'First, who’s taking care of this pet?',
    helper: 'Used only for safety tips, for example solo evening walks.',
    options: () => [
      { value: 'female', label: 'Woman', icon: UserRound },
      { value: 'male', label: 'Man', icon: User },
      { value: 'other', label: 'Prefer not to say', icon: Sparkles },
    ],
  },
  {
    key: 'householdSize',
    title: 'How many people live in your home?',
    helper: 'More people usually means less time alone for a pet.',
    options: () => [
      { value: '1', label: 'Just me', icon: User },
      { value: '2', label: 'Two of us', icon: Users },
      { value: '3-4', label: '3 – 4 people', icon: UsersRound },
      { value: '5+', label: '5 or more', icon: HousePlus },
    ],
  },
  {
    key: 'householdMembers',
    title: 'Who else lives with you?',
    helper: 'Some pets are gentler with young kids or elderly family.',
    options: () => [
      { value: 'adults_only', label: 'Adults only', icon: Users },
      { value: 'young_kids', label: 'Young kids', icon: Baby },
      { value: 'elderly', label: 'Elderly members', icon: Heart },
      { value: 'mixed_family', label: 'Kids & elderly', icon: UsersRound },
    ],
  },
  {
    key: 'homeType',
    title: 'What kind of home do you live in?',
    helper: 'Space and noise rules change which pets can thrive.',
    options: () => [
      { value: 'apartment', label: 'Apartment / flat', icon: Building2 },
      { value: 'bungalow', label: 'House / bungalow', icon: Home },
      { value: 'studio', label: 'Studio / shared flat', icon: Sofa },
    ],
  },
  {
    key: 'floorLevel',
    title: 'Which floor are you on?',
    helper: 'High floors without a lift or balcony nets are a real risk for many pets.',
    options: () => [
      { value: 'ground', label: 'Ground floor', icon: Home },
      { value: '1-3', label: '1st – 3rd', icon: Building },
      { value: '4-10', label: '4th – 10th', icon: Building2 },
      { value: '11+', label: '11th or higher', icon: Building2 },
    ],
    toggles: [
      { key: 'hasElevator', label: 'My building has a lift', hint: 'Needed for daily walks from high floors' },
      { key: 'hasSafetySetup', label: 'Balconies netted / yard fenced', hint: 'Prevents falls and escapes' },
    ],
  },
  {
    key: 'workStatus',
    title: 'What does a normal weekday look like?',
    helper: 'This decides how many hours your pet spends alone.',
    options: () => [
      { value: 'wfh', label: 'Work from home', icon: Laptop },
      { value: 'hybrid', label: 'Hybrid', icon: Repeat },
      { value: 'full_time_out', label: 'Out 8–10 hrs a day', icon: Briefcase },
      { value: 'student_flexible', label: 'Student / flexible', icon: GraduationCap },
      { value: 'homemaker_retired', label: 'Home most of the day', icon: Coffee },
    ],
  },
  {
    key: 'dailyTimeMinutes',
    title: 'How much time can you truly give each day?',
    helper: 'Walks, play, feeding and cleaning. Be honest, not hopeful.',
    options: () => [
      { value: '15', label: '15–20 min', icon: Timer },
      { value: '45', label: '45–60 min', icon: Clock3 },
      { value: '90', label: 'About 1.5 hours', icon: Clock },
      { value: '120+', label: '2+ hours', icon: Clock },
    ],
  },
  {
    key: 'monthlyBudgetTier',
    title: 'What can you spend on care each month?',
    helper: 'Food, litter, grooming and routine vet care. Emergencies come on top.',
    options: (currency) => [
      { value: 'budget', label: currency === 'INR' ? '₹1k – 3.5k' : '$15 – 50', hint: 'Tight budget', icon: Wallet },
      { value: 'moderate', label: currency === 'INR' ? '₹3.5k – 8k' : '$50 – 120', hint: 'Comfortable', icon: Wallet },
      { value: 'premium', label: currency === 'INR' ? '₹8k – 15k+' : '$120 – 220+', hint: 'Generous', icon: Wallet },
    ],
  },
  {
    key: 'cleanlinessTolerance',
    title: 'How do you feel about hair and smells?',
    helper: 'Shedding and odor are the most common reasons pets get rehomed.',
    options: () => [
      { value: 'strict', label: 'Keep it spotless', hint: 'Low hair & odor only', icon: Sparkles },
      { value: 'moderate', label: 'Some is fine', hint: 'Regular cleaning is OK', icon: Wind },
      { value: 'relaxed', label: 'Doesn’t bother me', hint: 'Fur is part of life', icon: Heart },
    ],
  },
];
