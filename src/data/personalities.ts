import type { LucideIcon } from 'lucide-react';
import { MORE_ARCHETYPES, MORE_ARCHETYPE_TRAITS } from './morePersonalities';
import {
  AlarmClock,
  AlarmClockOff,
  Backpack,
  BatteryFull,
  BedDouble,
  Bird,
  Brain,
  CalendarCheck,
  Car,
  ClipboardList,
  Clock,
  CloudRain,
  Coffee,
  Compass,
  Cookie,
  Dices,
  DoorOpen,
  Dumbbell,
  Ear,
  Eye,
  EyeOff,
  Feather,
  Flame,
  Flower,
  Footprints,
  Gamepad2,
  Ghost,
  Gift,
  Hand,
  Handshake,
  Heart,
  HeartHandshake,
  Hourglass,
  Lamp,
  Laugh,
  Leaf,
  Link,
  ListChecks,
  Megaphone,
  MessageCircle,
  MessagesSquare,
  Mic,
  Moon,
  Mountain,
  Music,
  PartyPopper,
  Plane,
  Repeat,
  Rocket,
  Search,
  Shield,
  ShoppingBag,
  Shuffle,
  Signpost,
  Smile,
  Sofa,
  Sparkles,
  Sprout,
  Square,
  Sun,
  Sunrise,
  Sunset,
  Tornado,
  Trees,
  Trophy,
  Tv,
  Users,
  UsersRound,
  Volume2,
  VolumeX,
  Wind,
  Zap,
} from 'lucide-react';

/** The seven personality traits every answer and every animal is scored on (-2 … +2). */
export type TraitKey = 'energy' | 'social' | 'affection' | 'routine' | 'night' | 'bold' | 'voice';
export type TraitVector = Record<TraitKey, number>;

export const TRAITS: Array<{ key: TraitKey; low: string; high: string }> = [
  { key: 'energy', low: 'Chill', high: 'Hyper' },
  { key: 'social', low: 'Solo', high: 'Social' },
  { key: 'affection', low: 'Independent', high: 'Cuddly' },
  { key: 'routine', low: 'Spontaneous', high: 'Routine' },
  { key: 'night', low: 'Early bird', high: 'Night owl' },
  { key: 'bold', low: 'Cautious', high: 'Bold' },
  { key: 'voice', low: 'Quiet', high: 'Loud' },
];

export interface PersonalityOption {
  id: string;
  label: string;
  icon: LucideIcon;
  /** How picking this answer nudges each trait. */
  traits: Partial<TraitVector>;
}

/** Selected option ids per question. A plain string is accepted for older saves. */
export type PersonalityAnswers = Record<string, string[] | string>;

/** Default number of answers a person may pick on a question (each question can set its own). */
export const MAX_PICKS = 2;

/** How many questions one run of the quiz asks (picked adaptively from the pool). */
export const QUIZ_LENGTH = 12;

/** How many answers this question allows. */
export const picksFor = (q: PersonalityQuestion) => q.maxPicks ?? MAX_PICKS;

/** "Pick one" / "Pick up to 2" / "Pick all that fit (up to 3)". */
export const pickHint = (q: PersonalityQuestion) => {
  if (q.scale) return 'Pick the one closest to you';
  const n = picksFor(q);
  return n === 1 ? 'Pick one' : n >= 3 ? `Pick all that fit (up to ${n})` : `Pick up to ${n}`;
};

const pickedIds = (v: string[] | string | undefined): string[] => (Array.isArray(v) ? v : v ? [v] : []);

export interface PersonalityQuestion {
  id: string;
  prompt: string;
  options: PersonalityOption[];
  /** How many answers may be picked: 1 for either/or questions, 2–3 where several can be true. */
  maxPicks?: number;
  /** Set on the seven direct "where are you on this scale" questions: the trait it measures. */
  scale?: TraitKey;
}

export interface AnimalArchetype {
  id: string;
  animalName: string;
  archetypeTitle: string;
  imageUrl: string;
  accentColor: string;
  bgTint: string;
  oneLiner: string;
  socialBattery: string;
  peakHour: string;
  loveLanguage: string;
  bestFriendMatch: string;
  chaoticMatch: string;
  linkedPetId: string;
}

/** Builds a pick-one question whose five answers run from one end of a trait to the other. */
const scaleQ = (
  trait: TraitKey,
  prompt: string,
  steps: Array<[string, LucideIcon]>,
): PersonalityQuestion => ({
  id: `scale_${trait}`,
  scale: trait,
  maxPicks: 1,
  prompt,
  options: steps.map(([label, icon], i) => ({ id: `${trait}_${i}`, label, icon, traits: { [trait]: i - 2 } })),
});

/** One direct question per trait: every run asks all seven, so each dot on your chart is measured, not guessed. */
const SCALE_QUESTIONS: PersonalityQuestion[] = [
  scaleQ('energy', 'A free Saturday. Your energy is…', [
    ['Couch, all day', Sofa], ['A slow walk at most', Footprints], ['A bit of both', Shuffle], ['Out and about', Compass], ['Non-stop till night', Zap],
  ]),
  scaleQ('social', 'After a long week, you recharge…', [
    ['Completely alone', Lamp], ['With one person', Heart], ['Depends on the week', Shuffle], ['With a few friends', Users], ['With a big crowd', PartyPopper],
  ]),
  scaleQ('affection', 'Hugs and cuddles are…', [
    ['Please don’t', Hand], ['Only for my closest', Handshake], ['Nice sometimes', Smile], ['Pretty great', Heart], ['My love language', HeartHandshake],
  ]),
  scaleQ('routine', 'Your days are usually…', [
    ['Totally unplanned', Dices], ['Loosely planned', Signpost], ['Half and half', Shuffle], ['Mostly planned', ListChecks], ['Same routine, every day', CalendarCheck],
  ]),
  scaleQ('night', 'Left to yourself, you’d fall asleep at…', [
    ['Before 10 PM', Sunrise], ['10 – 11 PM', Sunset], ['Around midnight', Clock], ['1 – 2 AM', Moon], ['After 3 AM', Ghost],
  ]),
  scaleQ('bold', 'Something new and a bit risky comes up. You…', [
    ['Hard pass', Shield], ['Think about it for weeks', Brain], ['Maybe, with a plan', ClipboardList], ['Probably say yes', Mountain], ['Yes before they finish', Rocket],
  ]),
  scaleQ('voice', 'In a group, how much of the talking is you?', [
    ['Almost none', VolumeX], ['A little', Ear], ['My fair share', MessageCircle], ['Quite a lot', MessagesSquare], ['Most of it, loudly', Megaphone],
  ]),
];

/**
 * The question pool. Each run asks QUIZ_LENGTH of them, chosen one at a time by
 * pickNextQuestion() so the quiz adapts to your answers.
 */
export const PERSONALITY_QUESTIONS: PersonalityQuestion[] = [
  ...SCALE_QUESTIONS,
  {
    id: 'cancelled',
    maxPicks: 2,
    prompt: 'Plans get cancelled last minute. You…',
    options: [
      { id: 'celebrate', label: 'Secretly celebrate', icon: Sofa, traits: { social: -2, energy: -1 } },
      { id: 'new_plans', label: 'Make new plans', icon: PartyPopper, traits: { social: 2, energy: 1 } },
      { id: 'night_hobby', label: 'Start a 2 AM hobby', icon: Moon, traits: { night: 2, social: -1 } },
      { id: 'voice_rant', label: 'Send a 3-min voice note', icon: Mic, traits: { voice: 2, social: 1 } },
      { id: 'nap', label: 'Nap. Immediately.', icon: BedDouble, traits: { energy: -2, night: 1 } },
      { id: 'solo_trip', label: 'Go somewhere new, solo', icon: Compass, traits: { bold: 2, social: -1 } },
    ],
  },
  {
    id: 'party',
    maxPicks: 2,
    prompt: 'At a party you are…',
    options: [
      { id: 'centre', label: 'The centre of it', icon: Sparkles, traits: { social: 2, voice: 2 } },
      { id: 'corner', label: 'In a quiet corner', icon: Eye, traits: { social: -2, voice: -1 } },
      { id: 'my_people', label: 'Glued to my 2 people', icon: Users, traits: { affection: 2, social: -1 } },
      { id: 'explore', label: 'Exploring the house', icon: Compass, traits: { bold: 2, energy: 1 } },
      { id: 'dance', label: 'Owning the dance floor', icon: Music, traits: { energy: 2, social: 1, voice: 1 } },
      { id: 'leave_early', label: 'Home by 10 PM', icon: DoorOpen, traits: { night: -2, social: -1 } },
    ],
  },
  {
    id: 'energy',
    maxPicks: 1,
    prompt: 'Your energy peaks…',
    options: [
      { id: 'morning', label: 'Early morning', icon: Sunrise, traits: { night: -2, routine: 1 } },
      { id: 'afternoon', label: 'Lazy afternoon', icon: Sun, traits: { energy: -2, night: -1 } },
      { id: 'late_night', label: 'Late night', icon: Moon, traits: { night: 2 } },
      { id: 'bursts', label: 'In random bursts', icon: Zap, traits: { routine: -2, energy: 1 } },
      { id: 'evening', label: 'Golden hour', icon: Sunset, traits: { night: 1, social: 1 } },
      { id: 'always', label: 'Always on', icon: BatteryFull, traits: { energy: 2, routine: 1 } },
    ],
  },
  {
    id: 'alarm',
    maxPicks: 1,
    prompt: 'Your alarm goes off. You…',
    options: [
      { id: 'before', label: 'Woke up before it', icon: AlarmClock, traits: { night: -2, routine: 2 } },
      { id: 'snooze', label: 'Snooze ×5', icon: BedDouble, traits: { night: 1, energy: -1 } },
      { id: 'what_alarm', label: 'What alarm?', icon: AlarmClockOff, traits: { routine: -2, night: 1 } },
      { id: 'leap', label: 'Leap up, ready to go', icon: Rocket, traits: { energy: 2, night: -1 } },
      { id: 'backup', label: 'Set 3 backup alarms', icon: ListChecks, traits: { routine: 2, bold: -1 } },
      { id: 'bedtime', label: 'I’m just going to bed', icon: Moon, traits: { night: 2, routine: -1 } },
    ],
  },
  {
    id: 'fries',
    maxPicks: 1,
    prompt: 'Someone reaches for your fries…',
    options: [
      { id: 'share', label: 'Share them all', icon: Heart, traits: { affection: 2, social: 1 } },
      { id: 'once', label: 'Fine, just one', icon: Smile, traits: { routine: 1, affection: 1 } },
      { id: 'hands_off', label: 'Hands off!', icon: Hand, traits: { affection: -2, bold: 1 } },
      { id: 'besties', label: 'Besties only', icon: UsersRound, traits: { social: -2, affection: 1 } },
      { id: 'trade', label: 'Trade for your nuggets', icon: Handshake, traits: { social: 1, bold: 1 } },
      { id: 'order_more', label: 'Order extra for everyone', icon: ShoppingBag, traits: { affection: 2, voice: 1 } },
    ],
  },
  {
    id: 'room',
    maxPicks: 2,
    prompt: 'Your room right now?',
    options: [
      { id: 'minimal', label: 'Clean & minimal', icon: Square, traits: { routine: 2, voice: -1 } },
      { id: 'cozy', label: 'Blanket fort', icon: BedDouble, traits: { energy: -1, affection: 1 } },
      { id: 'chaos', label: 'Organised chaos', icon: Shuffle, traits: { routine: -2 } },
      { id: 'packing', label: 'Half-packed bag', icon: Backpack, traits: { bold: 2, routine: -1 } },
      { id: 'plants', label: 'Plant jungle', icon: Leaf, traits: { routine: 1, energy: -1, affection: 1 } },
      { id: 'cave', label: 'Dark cave, fairy lights', icon: Lamp, traits: { night: 2, social: -1 } },
    ],
  },
  {
    id: 'texting',
    maxPicks: 2,
    prompt: 'Your texting style?',
    options: [
      { id: 'instant', label: 'Instant replies', icon: MessageCircle, traits: { social: 1, affection: 1, energy: 1 } },
      { id: 'voice', label: 'Voice notes only', icon: Mic, traits: { voice: 2 } },
      { id: 'later', label: 'Reply in 3 days', icon: Hourglass, traits: { social: -2, energy: -1 } },
      { id: 'short', label: '“k.”', icon: MessagesSquare, traits: { voice: -2, routine: 1 } },
      { id: 'memes', label: 'Memes & reels only', icon: Laugh, traits: { social: 1, voice: 1, routine: -1 } },
      { id: 'seen', label: 'Left on seen (sorry)', icon: Eye, traits: { affection: -2, social: -1 } },
    ],
  },
  {
    id: 'stress',
    maxPicks: 2,
    prompt: 'Stressed out? You…',
    options: [
      { id: 'hug', label: 'Need a hug', icon: HeartHandshake, traits: { affection: 2 } },
      { id: 'disappear', label: 'Vanish for a day', icon: EyeOff, traits: { social: -2, bold: -1 } },
      { id: 'work_off', label: 'Work it off', icon: Dumbbell, traits: { energy: 2, routine: 1 } },
      { id: 'slow', label: 'Slow right down', icon: Leaf, traits: { energy: -2, routine: 1 } },
      { id: 'snack', label: 'Stress snacks', icon: Cookie, traits: { energy: -1, affection: 1 } },
      { id: 'rant', label: 'Rant to a friend', icon: MessageCircle, traits: { voice: 2, social: 1 } },
    ],
  },
  {
    id: 'sound',
    maxPicks: 1,
    prompt: 'Your home sounds like…',
    options: [
      { id: 'loud', label: 'Music & chatter', icon: Volume2, traits: { voice: 2, social: 1 } },
      { id: 'silent', label: 'Total silence', icon: VolumeX, traits: { voice: -2 } },
      { id: 'humming', label: 'Me, singing alone', icon: Music, traits: { voice: 1, social: -1 } },
      { id: 'depends', label: 'Depends on the hour', icon: Moon, traits: { night: 1, routine: -1 } },
      { id: 'tv', label: 'TV always on', icon: Tv, traits: { energy: -1, voice: 1 } },
      { id: 'birds', label: 'Birds & rain sounds', icon: Bird, traits: { night: -1, voice: -1, energy: -1 } },
    ],
  },
  {
    id: 'weekend',
    maxPicks: 2,
    prompt: 'Perfect weekend?',
    options: [
      { id: 'road_trip', label: 'Spontaneous road trip', icon: Car, traits: { bold: 2, energy: 1, routine: -1 } },
      { id: 'rainy', label: 'Blanket & rain', icon: CloudRain, traits: { energy: -2, affection: 1 } },
      { id: 'gossip', label: 'Friends & gossip', icon: Laugh, traits: { social: 2, voice: 1 } },
      { id: 'garden', label: 'Sunny garden & snacks', icon: Sprout, traits: { night: -2, energy: -1 } },
      { id: 'trek', label: 'Sunrise trek', icon: Mountain, traits: { night: -2, energy: 2, bold: 1 } },
      { id: 'gaming', label: 'All-night gaming', icon: Gamepad2, traits: { night: 2, social: -1 } },
    ],
  },
  {
    id: 'friends',
    maxPicks: 1,
    prompt: 'In your friend group you are…',
    options: [
      { id: 'hype', label: 'The hype one', icon: Megaphone, traits: { voice: 2, energy: 1 } },
      { id: 'calm', label: 'The calm one', icon: Feather, traits: { energy: -1, voice: -1, routine: 1 } },
      { id: 'funny', label: 'The chaos goblin', icon: Tornado, traits: { routine: -2, voice: 1 } },
      { id: 'protector', label: 'The protector', icon: Shield, traits: { bold: 1, routine: 1, affection: 1 } },
      { id: 'planner', label: 'The planner', icon: ClipboardList, traits: { routine: 2 } },
      { id: 'listener', label: 'The therapist friend', icon: Ear, traits: { affection: 2, voice: -1 } },
    ],
  },
  {
    id: 'new_place',
    maxPicks: 1,
    prompt: 'You walk into a new place…',
    options: [
      { id: 'explore', label: 'Explore every corner', icon: Search, traits: { bold: 2 } },
      { id: 'sofa', label: 'Find the comfiest seat', icon: Sofa, traits: { energy: -2 } },
      { id: 'stick', label: 'Stick close to my person', icon: Link, traits: { affection: 2, bold: -1 } },
      { id: 'watch', label: 'Watch from a distance', icon: Eye, traits: { bold: -2, social: -1 } },
      { id: 'chat', label: 'Chat up a stranger', icon: MessageCircle, traits: { social: 2, voice: 1 } },
      { id: 'exits', label: 'Map out the exits', icon: Signpost, traits: { bold: -1, routine: 1 } },
    ],
  },
  {
    id: 'routine',
    maxPicks: 1,
    prompt: 'Routines are…',
    options: [
      { id: 'routine', label: 'My whole personality', icon: CalendarCheck, traits: { routine: 2 } },
      { id: 'surprise', label: 'Boring. Surprise me!', icon: Gift, traits: { routine: -2, bold: 1 } },
      { id: 'both', label: 'Fine, on weekdays', icon: Repeat, traits: { routine: 1, social: 1 } },
      { id: 'mood', label: 'Decided by my mood', icon: Dices, traits: { routine: -1, voice: 1 } },
      { id: 'midnight', label: 'Midnight is my routine', icon: Moon, traits: { night: 2, routine: 1 } },
      { id: 'none', label: 'What’s a routine?', icon: Wind, traits: { routine: -2, energy: 1 } },
    ],
  },
  {
    id: 'exercise',
    maxPicks: 2,
    prompt: 'Exercise for you is…',
    options: [
      { id: 'runs', label: 'Daily runs', icon: Footprints, traits: { energy: 2, routine: 1 } },
      { id: 'walks', label: 'Long walks', icon: Trees, traits: { energy: 1, social: 1 } },
      { id: 'stretch', label: 'Gentle stretching', icon: Flower, traits: { energy: -1, routine: 1 } },
      { id: 'couch', label: 'The couch is cardio', icon: Tv, traits: { energy: -2 } },
      { id: 'room_dance', label: 'Dancing in my room', icon: Music, traits: { energy: 1, voice: 1, social: -1 } },
      { id: 'team', label: 'Team sports', icon: Trophy, traits: { social: 2, bold: 1 } },
    ],
  },
  {
    id: 'vibe',
    maxPicks: 1,
    prompt: 'Your vibe in one word?',
    options: [
      { id: 'sunshine', label: 'Sunshine', icon: Sun, traits: { social: 1, affection: 1, night: -1 } },
      { id: 'mysterious', label: 'Mysterious', icon: Moon, traits: { night: 1, social: -1, voice: -1 } },
      { id: 'chaotic', label: 'Chaotic', icon: Tornado, traits: { routine: -2, energy: 1 } },
      { id: 'chill', label: 'Chill', icon: Coffee, traits: { energy: -1, routine: 1 } },
      { id: 'cozy', label: 'Cosy', icon: Heart, traits: { affection: 2, energy: -1 } },
      { id: 'fearless', label: 'Fearless', icon: Flame, traits: { bold: 2, voice: 1 } },
    ],
  },
  {
    id: 'superpower',
    maxPicks: 1,
    prompt: 'Pick a superpower',
    options: [
      { id: 'never_tired', label: 'Never get tired', icon: BatteryFull, traits: { energy: 2 } },
      { id: 'invisible', label: 'Invisibility', icon: Ghost, traits: { social: -2, bold: -1 } },
      { id: 'mind_reading', label: 'Read minds', icon: Brain, traits: { affection: 1, voice: -1 } },
      { id: 'talk', label: 'Talk to anyone', icon: MessagesSquare, traits: { voice: 2, social: 1 } },
      { id: 'teleport', label: 'Teleport anywhere', icon: Plane, traits: { bold: 2, routine: -1 } },
      { id: 'pause', label: 'Pause time for naps', icon: Clock, traits: { energy: -2, night: 1 } },
    ],
  },
  {
    id: 'fits',
    maxPicks: 3,
    prompt: 'Which of these sound like you?',
    options: [
      { id: 'talk_plants', label: 'I talk to plants & pets', icon: Sprout, traits: { affection: 2, voice: 1 } },
      { id: 'recharge', label: 'I need alone time to recharge', icon: BatteryFull, traits: { social: -2 } },
      { id: 'always_early', label: 'I’m always early', icon: Clock, traits: { routine: 2, night: -1 } },
      { id: 'bored_fast', label: 'I get bored fast', icon: Zap, traits: { energy: 1, routine: -2 } },
      { id: 'loud_laugh', label: 'I have the loudest laugh', icon: Laugh, traits: { voice: 2, social: 1 } },
      { id: 'adventure', label: 'I’d try any adventure sport', icon: Mountain, traits: { bold: 2, energy: 1 } },
    ],
  },
  {
    id: 'snack',
    maxPicks: 1,
    prompt: 'Midnight snack?',
    options: [
      { id: 'asleep', label: 'Never, I’m asleep', icon: BedDouble, traits: { night: -2, routine: 1 } },
      { id: 'chips_bed', label: 'Chips in bed', icon: Cookie, traits: { night: 1, energy: -1 } },
      { id: 'cook_1am', label: 'Full meal cooked at 1 AM', icon: Flame, traits: { night: 2, bold: 1 } },
      { id: 'shared', label: 'Whatever someone shares', icon: Handshake, traits: { social: 1, affection: 1 } },
      { id: 'planned', label: 'A healthy snack I planned', icon: ListChecks, traits: { routine: 2 } },
      { id: 'fridge_raid', label: 'Loud fridge raid', icon: Volume2, traits: { voice: 1, night: 1, energy: 1 } },
    ],
  },
  {
    id: 'holiday',
    maxPicks: 2,
    prompt: 'Dream holiday?',
    options: [
      { id: 'trek', label: 'Mountain trek', icon: Mountain, traits: { energy: 2, bold: 1 } },
      { id: 'beach_book', label: 'Beach & a book', icon: Sun, traits: { energy: -2, social: -1 } },
      { id: 'nightlife', label: 'City nightlife', icon: PartyPopper, traits: { night: 2, social: 2 } },
      { id: 'family_trip', label: 'Big family trip', icon: Users, traits: { affection: 2, social: 1 } },
      { id: 'backpack', label: 'Unplanned backpacking', icon: Backpack, traits: { routine: -2, bold: 2 } },
      { id: 'same_place', label: 'My favourite place, again', icon: Repeat, traits: { routine: 2, bold: -1 } },
    ],
  },
  {
    id: 'movie',
    maxPicks: 1,
    prompt: 'Movie night pick?',
    options: [
      { id: 'horror', label: 'Horror, lights off', icon: Ghost, traits: { bold: 2, night: 1 } },
      { id: 'romcom', label: 'Rom-com & a blanket', icon: Heart, traits: { affection: 2, energy: -1 } },
      { id: 'action', label: 'Loud action movie', icon: Rocket, traits: { energy: 2, voice: 1 } },
      { id: 'documentary', label: 'A documentary', icon: Brain, traits: { routine: 1, voice: -1 } },
      { id: 'comedy_group', label: 'Comedy with the gang', icon: Laugh, traits: { social: 2, voice: 1 } },
      { id: 'asleep_10', label: 'Asleep in 10 minutes', icon: Moon, traits: { energy: -2, night: -1 } },
    ],
  },
  {
    id: 'hugs',
    maxPicks: 1,
    prompt: 'Hugs are…',
    options: [
      { id: 'always', label: 'Always welcome', icon: HeartHandshake, traits: { affection: 2, social: 1 } },
      { id: 'my_people', label: 'Only from my people', icon: UsersRound, traits: { affection: 1, social: -1 } },
      { id: 'ask_first', label: 'Ask first, please', icon: Hand, traits: { affection: -1, bold: -1 } },
      { id: 'no', label: 'A firm no', icon: Shield, traits: { affection: -2 } },
      { id: 'love_language', label: 'My love language', icon: Heart, traits: { affection: 2, voice: 1 } },
      { id: 'quick', label: 'Fine, but quick', icon: Zap, traits: { affection: -1, energy: 1 } },
    ],
  },
  {
    id: 'group_chat',
    maxPicks: 2,
    prompt: 'In the group chat you…',
    options: [
      { id: 'memes', label: 'Send 40 memes', icon: Laugh, traits: { voice: 2, energy: 1 } },
      { id: 'lurk', label: 'Read, never reply', icon: EyeOff, traits: { social: -2, voice: -2 } },
      { id: 'plan', label: 'Plan everything', icon: ClipboardList, traits: { routine: 2, social: 1 } },
      { id: 'reply_3am', label: 'Reply at 3 AM', icon: Moon, traits: { night: 2 } },
      { id: 'hearts', label: 'Send heart emojis', icon: Heart, traits: { affection: 2 } },
      { id: 'drama', label: 'Start the drama', icon: Flame, traits: { bold: 2, voice: 1 } },
    ],
  },
  {
    id: 'new_skill',
    maxPicks: 1,
    prompt: 'Learning something new, you…',
    options: [
      { id: 'dive_in', label: 'Dive in head-first', icon: Rocket, traits: { bold: 2, routine: -1 } },
      { id: 'tutorials', label: 'Watch 10 tutorials first', icon: Tv, traits: { bold: -2, routine: 2 } },
      { id: 'with_friend', label: 'Learn with a friend', icon: Handshake, traits: { social: 2, affection: 1 } },
      { id: 'late_practice', label: 'Practise late at night', icon: Lamp, traits: { night: 2, social: -1 } },
      { id: 'quit_retry', label: 'Quit, then try again', icon: Repeat, traits: { energy: -1, routine: -1 } },
      { id: 'teach', label: 'Teach others as I go', icon: Megaphone, traits: { voice: 2, social: 1 } },
    ],
  },
  {
    id: 'weather',
    maxPicks: 2,
    prompt: 'Favourite weather?',
    options: [
      { id: 'sunny_morning', label: 'Sunny morning', icon: Sunrise, traits: { night: -2, energy: 1 } },
      { id: 'monsoon', label: 'Monsoon rain', icon: CloudRain, traits: { energy: -1, affection: 1 } },
      { id: 'storm_night', label: 'Stormy night', icon: Zap, traits: { night: 2, bold: 1 } },
      { id: 'breeze', label: 'Cool, quiet breeze', icon: Wind, traits: { energy: -1, voice: -1 } },
      { id: 'hot_day', label: 'Hot day, out all day', icon: Sun, traits: { energy: 2, bold: 1 } },
      { id: 'winter', label: 'Winter under a blanket', icon: Sofa, traits: { affection: 2, energy: -2 } },
    ],
  },
  {
    id: 'peeve',
    maxPicks: 2,
    prompt: 'What annoys you most?',
    options: [
      { id: 'late', label: 'People running late', icon: AlarmClock, traits: { routine: 2 } },
      { id: 'chewing', label: 'Loud chewing', icon: VolumeX, traits: { voice: -2 } },
      { id: 'ignored', label: 'Being ignored', icon: Heart, traits: { affection: 2, social: 1 } },
      { id: 'boring', label: 'Boring plans', icon: Dices, traits: { energy: 2, routine: -1 } },
      { id: 'rules', label: 'Too many rules', icon: Signpost, traits: { routine: -2, bold: 1 } },
      { id: 'early', label: 'Early mornings', icon: AlarmClockOff, traits: { night: 2 } },
    ],
  },
  {
    id: 'camera_roll',
    maxPicks: 3,
    prompt: 'Your camera roll is full of…',
    options: [
      { id: 'pets', label: 'Pet photos', icon: Heart, traits: { affection: 2 } },
      { id: 'selfies', label: 'Group selfies', icon: Users, traits: { social: 2 } },
      { id: 'sunrises', label: 'Sunrise shots', icon: Sunrise, traits: { night: -2 } },
      { id: 'adventures', label: 'Adventure clips', icon: Mountain, traits: { bold: 2, energy: 1 } },
      { id: 'lists', label: 'Screenshots of to-do lists', icon: ListChecks, traits: { routine: 2 } },
      { id: 'night_sky', label: 'Late-night city lights', icon: Moon, traits: { night: 2, voice: -1 } },
    ],
  },
  {
    id: 'conflict',
    maxPicks: 1,
    prompt: 'Someone is rude to your friend. You…',
    options: [
      { id: 'speak_up', label: 'Speak up, loudly', icon: Megaphone, traits: { voice: 2, bold: 2 } },
      { id: 'pull_away', label: 'Pull my friend away', icon: Hand, traits: { affection: 1, bold: -1 } },
      { id: 'cold_stare', label: 'One cold stare', icon: Eye, traits: { voice: -2, bold: 1 } },
      { id: 'talk_calm', label: 'Talk it out calmly', icon: MessageCircle, traits: { routine: 1, social: 1 } },
      { id: 'rant_later', label: 'Rant about it later', icon: Mic, traits: { voice: 1, night: 1 } },
      { id: 'hug_after', label: 'Hug my friend after', icon: HeartHandshake, traits: { affection: 2 } },
    ],
  },
  {
    id: 'first_thing',
    maxPicks: 2,
    prompt: 'First thing in the morning?',
    options: [
      { id: 'workout', label: 'Workout', icon: Dumbbell, traits: { energy: 2, night: -1 } },
      { id: 'scroll', label: 'Scroll in bed', icon: BedDouble, traits: { energy: -1, night: 1 } },
      { id: 'chai_quiet', label: 'Chai in silence', icon: Coffee, traits: { voice: -2, routine: 1 } },
      { id: 'cuddle_pet', label: 'Cuddle the pet', icon: Heart, traits: { affection: 2 } },
      { id: 'check_plan', label: 'Check my plan', icon: CalendarCheck, traits: { routine: 2 } },
      { id: 'noon', label: 'Morning? It’s noon.', icon: Sunset, traits: { night: 2, routine: -1 } },
    ],
  },
];

const BASE_ARCHETYPES: AnimalArchetype[] = [
  {
    id: 'golden-retriever',
    animalName: 'Golden Retriever',
    archetypeTitle: 'The Unfiltered Sunshine Friend',
    imageUrl: '/images/pets/golden-retriever.jpg',
    accentColor: '#B86E24',
    bgTint: '#FAF0E2',
    oneLiner: 'You walk into rooms like everyone there is your long-lost best friend, and you genuinely mean it.',
    socialBattery: 'Unlimited',
    peakHour: '8:00 AM Walk',
    loveLanguage: 'Showing up with snacks',
    bestFriendMatch: 'Indie Dog',
    chaoticMatch: 'Sugar Glider',
    linkedPetId: 'golden-retriever',
  },
  {
    id: 'indie-dog',
    animalName: 'Indian Pariah Dog',
    archetypeTitle: 'The Street-Smart Ride-or-Die',
    imageUrl: '/images/pets/indie-dog.jpg',
    accentColor: '#1F4D3D',
    bgTint: '#EAF2EE',
    oneLiner: 'Observant, zero-drama, and fiercely loyal—you read vibes in 5 seconds and always have your people’s back.',
    socialBattery: 'Selective',
    peakHour: '6:30 PM Sunset',
    loveLanguage: 'Remembering small details',
    bestFriendMatch: 'Golden Retriever',
    chaoticMatch: 'Cockatiel',
    linkedPetId: 'indie-dog',
  },
  {
    id: 'companion-small-dog',
    animalName: 'Shih Tzu Companion',
    archetypeTitle: 'The Cozy VIP Lap Royal',
    imageUrl: '/images/pets/companion-small-dog.jpg',
    accentColor: '#9B4D6A',
    bgTint: '#F8ECF1',
    oneLiner: 'Soft blankets, instant heart emojis, and happily shadowing your favorite humans from room to room.',
    socialBattery: 'Cuddle-Powered',
    peakHour: '7:00 PM Couch',
    loveLanguage: 'Constant affectionate check-ins',
    bestFriendMatch: 'Ragdoll Cat',
    chaoticMatch: 'Betta Fish',
    linkedPetId: 'companion-small-dog',
  },
  {
    id: 'indie-cat',
    animalName: 'Indie Cat',
    archetypeTitle: 'The Selective Cozy Introvert',
    imageUrl: '/images/pets/indie-cat.jpg',
    accentColor: '#3A5A6B',
    bgTint: '#EAF1F5',
    oneLiner: 'You look unbothered in public, yet send the funniest memes at midnight to the 3 people you trust.',
    socialBattery: '2 Hours Max',
    peakHour: '11:30 PM Zoomies',
    loveLanguage: 'Quietly sitting nearby',
    bestFriendMatch: 'Leopard Gecko',
    chaoticMatch: 'Golden Retriever',
    linkedPetId: 'indie-cat',
  },
  {
    id: 'fluffy-indoor-cat',
    animalName: 'Ragdoll Cat',
    archetypeTitle: 'The Soft Cloud Philosopher',
    imageUrl: '/images/pets/fluffy-indoor-cat.jpg',
    accentColor: '#6D597A',
    bgTint: '#F2EEF5',
    oneLiner: 'High-comfort aesthetic, gentle energy, and zero tolerance for chaos when there is a warm blanket nearby.',
    socialBattery: 'Calm & Cozy',
    peakHour: '4:00 PM Nap',
    loveLanguage: 'Peaceful quality time',
    bestFriendMatch: 'Shih Tzu Companion',
    chaoticMatch: 'House Rabbit',
    linkedPetId: 'fluffy-indoor-cat',
  },
  {
    id: 'budgie-cockatiel',
    animalName: 'Cockatiel',
    archetypeTitle: 'The Dramatic Whistle Star',
    imageUrl: '/images/pets/budgie-cockatiel.jpg',
    accentColor: '#2E7D6B',
    bgTint: '#E9F5F2',
    oneLiner: 'Expressive eyebrows, endless playlists, and 100% capable of turning a minor story into Broadway theater.',
    socialBattery: 'High-Vibe',
    peakHour: '10:00 AM Coffee',
    loveLanguage: 'Voice notes & inside jokes',
    bestFriendMatch: 'Sugar Glider',
    chaoticMatch: 'African Pygmy Hedgehog',
    linkedPetId: 'budgie-cockatiel',
  },
  {
    id: 'house-rabbit',
    animalName: 'House Rabbit',
    archetypeTitle: 'The Gentle Chaos Hopper',
    imageUrl: '/images/pets/house-rabbit.jpg',
    accentColor: '#8B5E3C',
    bgTint: '#F5EFE9',
    oneLiner: 'Sweet and quiet on the outside until sudden 7 PM zoomies hit—needs trust first before opening up.',
    socialBattery: 'Trust-Earned',
    peakHour: '7:30 PM Zoomies',
    loveLanguage: 'Sharing calm floor space',
    bestFriendMatch: 'Syrian Hamster',
    chaoticMatch: 'Golden Retriever',
    linkedPetId: 'house-rabbit',
  },
  {
    id: 'syrian-hamster',
    animalName: 'Syrian Hamster',
    archetypeTitle: 'The Secret Snack Hoarder',
    imageUrl: '/images/pets/syrian-hamster.jpg',
    accentColor: '#C27D38',
    bgTint: '#FBF3E8',
    oneLiner: 'Independent night-owl with a hidden stash of favorite snacks, deep hobbies, and zero patience for uninvited roommates.',
    socialBattery: 'Solo Boss',
    peakHour: '12:30 AM Snack',
    loveLanguage: 'Gifting rare treats',
    bestFriendMatch: 'House Rabbit',
    chaoticMatch: 'Shih Tzu Companion',
    linkedPetId: 'syrian-hamster',
  },
  {
    id: 'planted-betta-aquascape',
    animalName: 'Betta Fish',
    archetypeTitle: 'The Aesthetic Solo Sanctuary',
    imageUrl: '/images/pets/planted-betta-aquascape.jpg',
    accentColor: '#1E607A',
    bgTint: '#E8F3F7',
    oneLiner: 'Curated lighting, serene vibe, strong boundaries—you look effortless while silently judging messy drama.',
    socialBattery: 'Low & Curated',
    peakHour: '6:00 PM Vibe',
    loveLanguage: 'Creating calm spaces',
    bestFriendMatch: 'Leopard Gecko',
    chaoticMatch: 'Cockatiel',
    linkedPetId: 'planted-betta-aquascape',
  },
  {
    id: 'leopard-gecko',
    animalName: 'Leopard Gecko',
    archetypeTitle: 'The Unbothered Night Minimalist',
    imageUrl: '/images/pets/leopard-gecko.jpg',
    accentColor: '#9D6B2E',
    bgTint: '#FBF4E9',
    oneLiner: 'Zero noise, tiny mysterious smile, thriving peacefully in your own well-curated corner.',
    socialBattery: 'Low-Key',
    peakHour: '9:30 PM Chill',
    loveLanguage: 'Respecting personal space',
    bestFriendMatch: 'Betta Fish',
    chaoticMatch: 'Golden Retriever',
    linkedPetId: 'leopard-gecko',
  },
  {
    id: 'pygmy-hedgehog',
    animalName: 'African Pygmy Hedgehog',
    archetypeTitle: 'The Soft-Hearted Spiky Guard',
    imageUrl: '/images/pets/pygmy-hedgehog.jpg',
    accentColor: '#785B48',
    bgTint: '#F5EFEA',
    oneLiner: 'Guarded on the outside until you feel warm and safe—then pure soft, loyal comfort.',
    socialBattery: 'Protect Mode',
    peakHour: '10:30 PM',
    loveLanguage: 'Warm blankets & honesty',
    bestFriendMatch: 'Hermann’s Tortoise',
    chaoticMatch: 'Cockatiel',
    linkedPetId: 'pygmy-hedgehog',
  },
  {
    id: 'sugar-glider',
    animalName: 'Sugar Glider',
    archetypeTitle: 'The 2 AM Chaos Bestie',
    imageUrl: '/images/pets/sugar-glider.jpg',
    accentColor: '#5B4E77',
    bgTint: '#F1EFF6',
    oneLiner: 'Sleepy potato all afternoon, sudden high-speed ideas and dramatic midnight voice notes after 10 PM.',
    socialBattery: 'Squad-Only',
    peakHour: '1:45 AM',
    loveLanguage: 'Late-night deep talks',
    bestFriendMatch: 'Cockatiel',
    chaoticMatch: 'Hermann’s Tortoise',
    linkedPetId: 'sugar-glider',
  },
  {
    id: 'hermanns-tortoise',
    animalName: 'Hermann’s Tortoise',
    archetypeTitle: 'The Slow-Living Old Soul',
    imageUrl: '/images/pets/hermanns-tortoise.jpg',
    accentColor: '#5B6B38',
    bgTint: '#EFF3E8',
    oneLiner: 'Never rushed by hustle culture—you move at your own pace, love warm sunlight, and outlast every trend.',
    socialBattery: 'Steady & Calm',
    peakHour: '11:00 AM Sun',
    loveLanguage: 'Unrushed quality time',
    bestFriendMatch: 'African Pygmy Hedgehog',
    chaoticMatch: 'Sugar Glider',
    linkedPetId: 'hermanns-tortoise',
  },
  {
    id: 'labrador-retriever',
    animalName: 'Labrador Retriever',
    archetypeTitle: 'The Snack-Powered Adventure Buddy',
    imageUrl: '/images/pets/labrador-retriever.jpg',
    accentColor: '#A96B2B',
    bgTint: '#FAF3EA',
    oneLiner: 'Always down for a spontaneous road trip, a swim, or an extra plate of biryani.',
    socialBattery: 'Always Ready',
    peakHour: '7:00 AM Trail',
    loveLanguage: 'Food & loyalty',
    bestFriendMatch: 'Beagle',
    chaoticMatch: 'Persian Cat',
    linkedPetId: 'labrador-retriever',
  },
  {
    id: 'german-shepherd',
    animalName: 'German Shepherd',
    archetypeTitle: 'The Organized Inner-Circle Guardian',
    imageUrl: '/images/pets/german-shepherd.jpg',
    accentColor: '#6C4A2C',
    bgTint: '#F5EFEA',
    oneLiner: 'Sharp, punctual, protective of your people, and always already checked the exit plan.',
    socialBattery: 'Mission-Focused',
    peakHour: '6:00 AM Routine',
    loveLanguage: 'Acts of protection',
    bestFriendMatch: 'Indian Pariah Dog',
    chaoticMatch: 'Sugar Glider',
    linkedPetId: 'german-shepherd',
  },
  {
    id: 'beagle',
    animalName: 'Beagle',
    archetypeTitle: 'The Curious Drama Nose',
    imageUrl: '/images/pets/beagle.jpg',
    accentColor: '#8D5631',
    bgTint: '#F8EFE8',
    oneLiner: 'Follows every interesting rumor or bakery smell straight across the street without looking back.',
    socialBattery: 'Pack-Friendly',
    peakHour: '5:30 PM Snack Hunt',
    loveLanguage: 'Sharing street food',
    bestFriendMatch: 'Labrador Retriever',
    chaoticMatch: 'Leopard Gecko',
    linkedPetId: 'beagle',
  },
  {
    id: 'pug',
    animalName: 'Pug',
    archetypeTitle: 'The Air-Conditioned Couch Comedian',
    imageUrl: '/images/pets/pug.jpg',
    accentColor: '#7C5D43',
    bgTint: '#F6F0EA',
    oneLiner: 'Allergic to cardio, deeply committed to afternoon naps, snacks, and dramatic breathing.',
    socialBattery: 'Couch-Side',
    peakHour: '9:00 PM Movie',
    loveLanguage: 'Cozy presence',
    bestFriendMatch: 'Persian Cat',
    chaoticMatch: 'German Shepherd',
    linkedPetId: 'pug',
  },
  {
    id: 'pomeranian-spitz',
    animalName: 'Pomeranian / Spitz',
    archetypeTitle: 'The Tiny Boss With Big Opinions',
    imageUrl: '/images/pets/pomeranian-spitz.jpg',
    accentColor: '#C57B35',
    bgTint: '#FBF3E8',
    oneLiner: 'Fluffy, well-groomed, instant replies, and 100% confident running any room regardless of height.',
    socialBattery: 'Sparkling',
    peakHour: '7:30 PM Party',
    loveLanguage: 'Hype & compliments',
    bestFriendMatch: 'Shih Tzu Companion',
    chaoticMatch: 'Hermann’s Tortoise',
    linkedPetId: 'pomeranian-spitz',
  },
  {
    id: 'persian-cat',
    animalName: 'Persian Cat',
    archetypeTitle: 'The High-Maintenance Royalty',
    imageUrl: '/images/pets/persian-cat.jpg',
    accentColor: '#7C6487',
    bgTint: '#F4F0F7',
    oneLiner: 'Zero rushing, spotless skincare routine, and quietly judges noisy people from a plush cushion.',
    socialBattery: 'VIP Only',
    peakHour: '3:00 PM Skincare',
    loveLanguage: 'Calm luxury',
    bestFriendMatch: 'Pug',
    chaoticMatch: 'Labrador Retriever',
    linkedPetId: 'persian-cat',
  },
  {
    id: 'siamese-cat',
    animalName: 'Siamese Cat',
    archetypeTitle: 'The Aesthetic Storyteller',
    imageUrl: '/images/pets/siamese-cat.jpg',
    accentColor: '#4E433E',
    bgTint: '#F4F1EF',
    oneLiner: 'Sharp eye contact, curated taste, and guaranteed to deliver a 6-minute voice note breakdown.',
    socialBattery: 'Chatty & Intense',
    peakHour: '10:00 PM Debrief',
    loveLanguage: 'Deep conversations',
    bestFriendMatch: 'Cockatiel',
    chaoticMatch: 'British Shorthair',
    linkedPetId: 'siamese-cat',
  },
  {
    id: 'british-shorthair',
    animalName: 'British Shorthair',
    archetypeTitle: 'The Unbothered Weekend Minimalist',
    imageUrl: '/images/pets/british-shorthair.jpg',
    accentColor: '#5B6770',
    bgTint: '#F1F3F5',
    oneLiner: 'Plush, polite, zero drama—likes your company as long as nobody tries to schedule a 7 AM hike.',
    socialBattery: 'Chill & Low-Key',
    peakHour: '8:00 PM Sofa',
    loveLanguage: 'Silent companionship',
    bestFriendMatch: 'Betta Fish',
    chaoticMatch: 'Siamese Cat',
    linkedPetId: 'british-shorthair',
  },
  {
    id: 'guinea-pig',
    animalName: 'Guinea Pig',
    archetypeTitle: 'The Cheerful Snack Squeaker',
    imageUrl: '/images/pets/guinea-pig.jpg',
    accentColor: '#6D5444',
    bgTint: '#F5F0EC',
    oneLiner: 'Daytime optimist who gets genuinely thrilled every single time the refrigerator door opens.',
    socialBattery: 'Sweet Squad',
    peakHour: '1:00 PM Lunch',
    loveLanguage: 'Sharing fresh snacks',
    bestFriendMatch: 'House Rabbit',
    chaoticMatch: 'Lovebird',
    linkedPetId: 'guinea-pig',
  },
  {
    id: 'bearded-dragon',
    animalName: 'Bearded Dragon',
    archetypeTitle: 'The Chill Sun-Basking Observer',
    imageUrl: '/images/pets/bearded-dragon.jpg',
    accentColor: '#9E733B',
    bgTint: '#F9F4EC',
    oneLiner: 'Unhurried, strangely photogenic, and totally happy chilling on a shoulder watching the world pass.',
    socialBattery: 'Solar Powered',
    peakHour: '12:00 PM Sun',
    loveLanguage: 'Warm calm hangs',
    bestFriendMatch: 'Hermann’s Tortoise',
    chaoticMatch: 'Pomeranian / Spitz',
    linkedPetId: 'bearded-dragon',
  },
  {
    id: 'lovebird-pair',
    animalName: 'Lovebird',
    archetypeTitle: 'The Colorful Ride-or-Die',
    imageUrl: '/images/pets/lovebird-pair.jpg',
    accentColor: '#C44D34',
    bgTint: '#FBF0ED',
    oneLiner: 'Bright outfits, fierce loyalty to your inner circle, and slightly spicy with strangers.',
    socialBattery: 'Duo Energy',
    peakHour: '6:00 PM Gossip',
    loveLanguage: 'Fierce defense',
    bestFriendMatch: 'Cockatiel',
    chaoticMatch: 'Guinea Pig',
    linkedPetId: 'lovebird-pair',
  },
  {
    id: 'border-collie',
    animalName: 'Border Collie',
    archetypeTitle: 'The Overachieving Workaholic',
    imageUrl: '/images/pets/border-collie.jpg',
    accentColor: '#3D7A2D',
    bgTint: '#EFF5EC',
    oneLiner: 'You have a colour-coded plan for your rest day and you still finish it early.',
    socialBattery: 'Full, if there is a task',
    peakHour: '6:00 AM Productivity',
    loveLanguage: 'Doing things together',
    bestFriendMatch: 'German Shepherd',
    chaoticMatch: 'Persian Cat',
    linkedPetId: 'border-collie',
  },
  {
    id: 'shiba-inu',
    animalName: 'Shiba Inu',
    archetypeTitle: 'The Dramatic Free Spirit',
    imageUrl: '/images/pets/shiba-inu.jpg',
    accentColor: '#3D7A2D',
    bgTint: '#EFF5EC',
    oneLiner: 'Loyal on your own terms, allergic to being told what to do, and capable of a world-class meltdown.',
    socialBattery: 'Selective',
    peakHour: 'Whenever you feel like it',
    loveLanguage: 'Sitting near, not on, you',
    bestFriendMatch: 'Indie Cat',
    chaoticMatch: 'Golden Retriever',
    linkedPetId: 'shiba-inu',
  },
  {
    id: 'african-grey',
    animalName: 'African Grey Parrot',
    archetypeTitle: 'The Sensitive Genius',
    imageUrl: '/images/pets/african-grey.jpg',
    accentColor: '#3D7A2D',
    bgTint: '#EFF5EC',
    oneLiner: 'You remember every word anyone has ever said to you, and you will quote it back at the perfect moment.',
    socialBattery: 'Deep talks only',
    peakHour: 'Evening Debate Hour',
    loveLanguage: 'Long conversations',
    bestFriendMatch: 'Siamese Cat',
    chaoticMatch: 'Ball Python',
    linkedPetId: 'african-grey',
  },
  {
    id: 'ferret',
    animalName: 'Ferret',
    archetypeTitle: 'The Chaos Gremlin',
    imageUrl: '/images/pets/ferret.jpg',
    accentColor: '#3D7A2D',
    bgTint: '#EFF5EC',
    oneLiner: 'You steal snacks, hide keys and somehow everyone still finds you adorable.',
    socialBattery: 'Fully charged, then a 4-hour nap',
    peakHour: 'Midnight Zoomies',
    loveLanguage: 'Surprise adventures',
    bestFriendMatch: 'Sugar Glider',
    chaoticMatch: 'Hermann’s Tortoise',
    linkedPetId: 'ferret',
  },
  {
    id: 'chihuahua',
    animalName: 'Chihuahua',
    archetypeTitle: 'The Tiny Fearless Boss',
    imageUrl: '/images/pets/chihuahua.jpg',
    accentColor: '#3D7A2D',
    bgTint: '#EFF5EC',
    oneLiner: 'Five feet of pure confidence; you will fight anyone for your people.',
    socialBattery: 'One trusted person',
    peakHour: 'Whenever you are needed',
    loveLanguage: 'Loyal protection',
    bestFriendMatch: 'German Shepherd',
    chaoticMatch: 'Great Dane',
    linkedPetId: 'chihuahua',
  },
  {
    id: 'maine-coon',
    animalName: 'Maine Coon',
    archetypeTitle: 'The Gentle Giant Hugger',
    imageUrl: '/images/pets/maine-coon.jpg',
    accentColor: '#3D7A2D',
    bgTint: '#EFF5EC',
    oneLiner: 'Big presence, soft heart: you are everyone\'s comfort person and you love it.',
    socialBattery: 'Warm & steady',
    peakHour: 'Cosy Evening',
    loveLanguage: 'Quality time',
    bestFriendMatch: 'Golden Retriever',
    chaoticMatch: 'Ferret',
    linkedPetId: 'maine-coon',
  },
  {
    id: 'koi',
    animalName: 'Koi',
    archetypeTitle: 'The Zen Garden Soul',
    imageUrl: '/images/pets/koi.jpg',
    accentColor: '#3D7A2D',
    bgTint: '#EFF5EC',
    oneLiner: 'Calm, patient and quietly lucky; you make everyone around you breathe slower.',
    socialBattery: 'Low & peaceful',
    peakHour: 'Golden Hour',
    loveLanguage: 'Peaceful company',
    bestFriendMatch: 'Hermann’s Tortoise',
    chaoticMatch: 'Pomeranian',
    linkedPetId: 'koi',
  },
  {
    id: 'ball-python',
    animalName: 'Ball Python',
    archetypeTitle: 'The Mysterious Introvert',
    imageUrl: '/images/pets/ball-python.jpg',
    accentColor: '#3D7A2D',
    bgTint: '#EFF5EC',
    oneLiner: 'Nobody quite knows what you are thinking, and you like it that way.',
    socialBattery: 'Nearly zero',
    peakHour: 'Midnight',
    loveLanguage: 'Silent, warm hangouts',
    bestFriendMatch: 'Leopard Gecko',
    chaoticMatch: 'Golden Retriever',
    linkedPetId: 'ball-python',
  },
  {
    id: 'fancy-rat',
    animalName: 'Fancy Rat',
    archetypeTitle: 'The Clever Night Cuddler',
    imageUrl: '/images/pets/fancy-rat.jpg',
    accentColor: '#3D7A2D',
    bgTint: '#EFF5EC',
    oneLiner: 'Smart, social and secretly the softest friend in the group chat after midnight.',
    socialBattery: 'High after dark',
    peakHour: '11:00 PM Snack Run',
    loveLanguage: 'Snacks and snuggles',
    bestFriendMatch: 'Sugar Glider',
    chaoticMatch: 'Persian Cat',
    linkedPetId: 'fancy-rat',
  },
  {
    id: 'canary',
    animalName: 'Canary',
    archetypeTitle: 'The Sunrise Solo Singer',
    imageUrl: '/images/pets/canary.jpg',
    accentColor: '#3D7A2D',
    bgTint: '#EFF5EC',
    oneLiner: 'You wake up singing, do your own thing and brighten rooms without needing a crowd.',
    socialBattery: 'Solo but sunny',
    peakHour: '7:00 AM Song',
    loveLanguage: 'Sharing playlists',
    bestFriendMatch: 'Budgie',
    chaoticMatch: 'Sugar Glider',
    linkedPetId: 'canary',
  },
  {
    id: 'siberian-husky',
    animalName: 'Siberian Husky',
    archetypeTitle: 'The Loud Escape Artist',
    imageUrl: '/images/pets/siberian-husky.jpg',
    accentColor: '#3D7A2D',
    bgTint: '#EFF5EC',
    oneLiner: 'Dramatic, adventurous and always talking back; rules are more like suggestions.',
    socialBattery: 'Wild & loud',
    peakHour: 'Moonlit Run',
    loveLanguage: 'Adventures and arguments',
    bestFriendMatch: 'Beagle',
    chaoticMatch: 'British Shorthair',
    linkedPetId: 'siberian-husky',
  },
  {
    id: 'neon-tetra',
    animalName: 'Neon Tetra',
    archetypeTitle: 'The Glowing Group-Chat Member',
    imageUrl: '/images/pets/neon-tetra.jpg',
    accentColor: '#3D7A2D',
    bgTint: '#EFF5EC',
    oneLiner: 'Quiet on your own, but you shine brightest moving with your crew.',
    socialBattery: 'Group mode only',
    peakHour: 'Movie Night',
    loveLanguage: 'Doing everything together',
    bestFriendMatch: 'Lovebird Pair',
    chaoticMatch: 'Shiba Inu',
    linkedPetId: 'neon-tetra',
  },
];

/** Animal personalities: one for every pet profile on the site. */
export const ANIMAL_ARCHETYPES: AnimalArchetype[] = [...BASE_ARCHETYPES, ...MORE_ARCHETYPES];

/** Trait profile of each animal personality (-2 … +2). */
const T = (energy: number, social: number, affection: number, routine: number, night: number, bold: number, voice: number): TraitVector => ({
  energy,
  social,
  affection,
  routine,
  night,
  bold,
  voice,
});

const BASE_TRAITS: Record<string, TraitVector> = {
  'golden-retriever': T(1, 2, 2, 0, -1, 0, 1),
  'indie-dog': T(1, 0, 1, 0, 0, 2, 0),
  'companion-small-dog': T(0, 1, 2, 1, -1, -1, 0),
  'indie-cat': T(0, -1, 0, -1, 1, 1, -1),
  'fluffy-indoor-cat': T(-1, 0, 2, 1, 0, -1, -1),
  'budgie-cockatiel': T(1, 2, 1, 0, -2, 0, 2),
  'house-rabbit': T(1, 0, 0, -1, 1, -1, -2),
  'syrian-hamster': T(1, -2, -1, -1, 2, 0, -1),
  'planted-betta-aquascape': T(-1, -2, -1, 2, 0, 0, -2),
  'leopard-gecko': T(-1, -1, -1, 1, 2, -1, -2),
  'pygmy-hedgehog': T(0, -2, -1, 0, 2, -2, -1),
  'sugar-glider': T(2, 1, 1, -2, 2, 1, 1),
  'hermanns-tortoise': T(-2, -1, 0, 2, -1, 0, -2),
  'labrador-retriever': T(2, 1, 1, 1, -2, 1, 0),
  'german-shepherd': T(1, -1, 1, 2, -1, 2, 0),
  'beagle': T(2, 1, 1, -2, 0, 2, 2),
  'pug': T(-2, 1, 2, 0, 0, -1, 1),
  'pomeranian-spitz': T(2, 2, 1, -1, 0, 1, 2),
  'persian-cat': T(-2, -1, 1, 2, 0, -2, -1),
  'siamese-cat': T(1, 1, 1, -1, 1, 1, 2),
  'british-shorthair': T(-1, -1, 0, 2, 0, -1, -1),
  'guinea-pig': T(0, 1, 1, 1, -1, -1, 1),
  'bearded-dragon': T(-1, 0, 0, 1, -2, 0, -2),
  'lovebird-pair': T(1, 0, 2, 0, -1, 0, 1),
  'border-collie': T(2, 0, 1, 2, -2, 1, 0),
  'shiba-inu': T(0, -1, -1, 0, 0, 1, 1),
  'african-grey': T(0, 0, 1, 1, 0, -1, 2),
  'ferret': T(2, 1, 1, -2, 1, 2, 0),
  'chihuahua': T(1, -1, 1, 0, 0, 2, 2),
  'maine-coon': T(-1, 1, 2, 0, 0, 1, 1),
  'koi': T(-2, 0, 0, 2, -1, 0, -2),
  'ball-python': T(-2, -2, -1, 1, 1, -2, -2),
  'fancy-rat': T(1, 1, 2, 0, 2, 0, 0),
  'canary': T(0, -1, -1, 1, -2, -1, 2),
  'siberian-husky': T(2, 0, 0, -2, 1, 2, 2),
  'neon-tetra': T(0, 2, 0, 1, 0, -1, -2),
};

export const ARCHETYPE_TRAITS: Record<string, TraitVector> = { ...BASE_TRAITS, ...MORE_ARCHETYPE_TRAITS };

const TRAIT_KEYS = TRAITS.map((t) => t.key);

/** Your score on each trait and how much evidence backs it. */
export function traitEvidence(selectedOptions: PersonalityAnswers): { value: TraitVector; weight: TraitVector } {
  const sum = {} as TraitVector;
  const weight = {} as TraitVector;
  TRAIT_KEYS.forEach((k) => {
    sum[k] = 0;
    weight[k] = 0;
  });
  PERSONALITY_QUESTIONS.forEach((q) => {
    const ids = pickedIds(selectedOptions[q.id]);
    const picked = q.options.filter((o) => ids.includes(o.id));
    if (!picked.length) return;
    // A direct scale answer counts double; a scenario answer only says something
    // about the traits it names. Traits an answer doesn't mention are left alone,
    // so they aren't dragged toward the middle.
    const w = (q.scale ? 2 : 1) / picked.length;
    picked.forEach((opt) => {
      Object.entries(opt.traits).forEach(([k, v]) => {
        sum[k as TraitKey] += (v ?? 0) * w;
        weight[k as TraitKey] += w;
      });
    });
  });
  const value = {} as TraitVector;
  TRAIT_KEYS.forEach((k) => {
    value[k] = weight[k] ? Math.max(-2, Math.min(2, sum[k] / (weight[k] + 0.2))) : 0;
  });
  return { value, weight };
}

/** The user's trait profile from their answers, on the same -2 … +2 scale as the animals. */
export function computeTraits(selectedOptions: PersonalityAnswers): TraitVector {
  return traitEvidence(selectedOptions).value;
}

/**
 * How far apart you and an animal sit, averaged over the seven traits (0 = identical, 4 = opposite).
 * Traits backed by more of your answers count more.
 */
function gap(you: TraitVector, weight: TraitVector, animal: TraitVector): number {
  let total = 0;
  let wsum = 0;
  TRAIT_KEYS.forEach((k) => {
    const c = weight[k] / (weight[k] + 1);
    total += c * (you[k] - animal[k]) ** 2;
    wsum += c;
  });
  return wsum ? Math.sqrt(total / wsum) : 4;
}

/** Gap 0 → 99%, 0.5 → 90%, 1 → 80%, 1.5 → 70%. */
const toPercent = (g: number) => Math.round(Math.max(35, Math.min(99, 100 - g * 20)));

export interface PersonalityResult {
  match: AnimalArchetype;
  matchPercent: number;
  runnerUp: AnimalArchetype;
  top: Array<{ archetype: AnimalArchetype; percent: number }>;
  userTraits: TraitVector;
  /** Traits where you and your animal agree most strongly, e.g. "Night owl". */
  sharedTraits: string[];
}

export function evaluatePersonality(selectedOptions: PersonalityAnswers): PersonalityResult {
  const { value: userTraits, weight } = traitEvidence(selectedOptions);
  const ranked = ANIMAL_ARCHETYPES.map((a) => ({
    archetype: a,
    g: gap(userTraits, weight, ARCHETYPE_TRAITS[a.id] ?? T(0, 0, 0, 0, 0, 0, 0)),
  })).sort((x, y) => x.g - y.g);

  const best = ranked[0];
  const animal = ARCHETYPE_TRAITS[best.archetype.id];
  const sharedTraits = TRAITS.map((t) => ({ t, u: userTraits[t.key], a: animal[t.key] }))
    .filter(({ u, a }) => Math.abs(a) >= 1 && Math.sign(u) === Math.sign(a) && Math.abs(u) >= 0.5)
    .sort((x, y) => Math.abs(x.u - x.a) - Math.abs(y.u - y.a))
    .slice(0, 3)
    .map(({ t, a }) => (a > 0 ? t.high : t.low));

  return {
    match: best.archetype,
    matchPercent: toPercent(best.g),
    runnerUp: ranked[1].archetype,
    top: ranked.slice(0, 3).map((r) => ({ archetype: r.archetype, percent: toPercent(r.g) })),
    userTraits,
    sharedTraits,
  };
}

/** Small seeded random generator so one run's question order is stable. */
export function seededRandom(seed: number) {
  let x = seed >>> 0 || 1;
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

/**
 * Choose the next question for this person.
 * Every run asks all seven direct scale questions (one per trait), mixed in among
 * scenario questions. Scenarios are chosen to test the traits where your two closest
 * animals differ most, so each answer separates them. A little randomness keeps retakes fresh.
 */
export function pickNextQuestion(answers: PersonalityAnswers, askedIds: string[], rand: () => number): PersonalityQuestion | undefined {
  const pool = PERSONALITY_QUESTIONS.filter((q) => !askedIds.includes(q.id));
  if (!pool.length) return undefined;
  const { weight } = traitEvidence(answers);

  const scalesLeft = pool.filter((q) => q.scale);
  const slotsLeft = Math.max(1, QUIZ_LENGTH - askedIds.length);
  const lastWasScale = PERSONALITY_QUESTIONS.find((q) => q.id === askedIds[askedIds.length - 1])?.scale;
  const mustAsk = scalesLeft.length >= slotsLeft;
  if (scalesLeft.length && askedIds.length > 0 && (mustAsk || (!lastWasScale && rand() < (scalesLeft.length / slotsLeft) * 1.6))) {
    // The trait we know least about goes first.
    const least = Math.min(...scalesLeft.map((q) => weight[q.scale!]));
    const options = scalesLeft.filter((q) => weight[q.scale!] - least < 0.5);
    return options[Math.floor(rand() * options.length)];
  }

  const answered = Object.values(answers).some((v) => pickedIds(v).length);
  let split = {} as TraitVector;
  TRAIT_KEYS.forEach((k) => (split[k] = 0));
  if (answered) {
    const r = evaluatePersonality(answers);
    const a = ARCHETYPE_TRAITS[r.top[0].archetype.id];
    const b = ARCHETYPE_TRAITS[r.top[1].archetype.id];
    const c = ARCHETYPE_TRAITS[r.top[2].archetype.id];
    if (a && b && c) split = Object.fromEntries(TRAIT_KEYS.map((k) => [k, (Math.abs(a[k] - b[k]) + Math.abs(a[k] - c[k])) / 8])) as TraitVector;
  }

  const scenarios = pool.filter((q) => !q.scale);
  if (!scenarios.length) return pool[0];
  const scored = scenarios
    .map((q) => ({
      q,
      usefulness: TRAIT_KEYS.reduce((acc, k) => {
        const vals = q.options.map((o) => o.traits[k]).filter((v): v is number => v !== undefined);
        if (!vals.length) return acc;
        const spread = Math.max(...vals, 0) - Math.min(...vals, 0);
        return acc + spread * (1 / (1 + weight[k]) + split[k]);
      }, 0),
    }))
    .sort((x, y) => y.usefulness - x.usefulness)
    .slice(0, 6);
  const weights = scored.map((s) => s.usefulness ** 2);
  let roll = rand() * weights.reduce((a, w) => a + w, 0);
  for (let i = 0; i < scored.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return scored[i].q;
  }
  return scored[0].q;
}
