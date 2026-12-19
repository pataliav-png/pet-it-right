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

/** Selected option ids per question (up to MAX_PICKS each). A plain string is accepted for older saves. */
export type PersonalityAnswers = Record<string, string[] | string>;

/** How many answers a person may pick per question. */
export const MAX_PICKS = 2;

const pickedIds = (v: string[] | string | undefined): string[] => (Array.isArray(v) ? v : v ? [v] : []);

export interface PersonalityQuestion {
  id: string;
  prompt: string;
  options: PersonalityOption[];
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

/** Short, quick-tap scenario questions (one per screen). */
export const PERSONALITY_QUESTIONS: PersonalityQuestion[] = [
  {
    id: 'cancelled',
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
    accentColor: '#1F6FD6',
    bgTint: '#EEF5FD',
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
    accentColor: '#1F6FD6',
    bgTint: '#EEF5FD',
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
    accentColor: '#1F6FD6',
    bgTint: '#EEF5FD',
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
    accentColor: '#1F6FD6',
    bgTint: '#EEF5FD',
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
    accentColor: '#1F6FD6',
    bgTint: '#EEF5FD',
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
    accentColor: '#1F6FD6',
    bgTint: '#EEF5FD',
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
    accentColor: '#1F6FD6',
    bgTint: '#EEF5FD',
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
    accentColor: '#1F6FD6',
    bgTint: '#EEF5FD',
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
    accentColor: '#1F6FD6',
    bgTint: '#EEF5FD',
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
    accentColor: '#1F6FD6',
    bgTint: '#EEF5FD',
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
    accentColor: '#1F6FD6',
    bgTint: '#EEF5FD',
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
    accentColor: '#1F6FD6',
    bgTint: '#EEF5FD',
    oneLiner: 'Quiet on your own, but you shine brightest moving with your crew.',
    socialBattery: 'Group mode only',
    peakHour: 'Movie Night',
    loveLanguage: 'Doing everything together',
    bestFriendMatch: 'Lovebird Pair',
    chaoticMatch: 'Shiba Inu',
    linkedPetId: 'neon-tetra',
  },
];

/** All 100 animal personalities: one for every pet profile on the site. */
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

/** The user's trait profile from their answers, scaled to -2 … +2 per trait. */
export function computeTraits(selectedOptions: PersonalityAnswers): TraitVector {
  const sum = {} as TraitVector;
  const reach = {} as TraitVector;
  TRAIT_KEYS.forEach((k) => {
    sum[k] = 0;
    reach[k] = 0;
  });
  PERSONALITY_QUESTIONS.forEach((q) => {
    const ids = pickedIds(selectedOptions[q.id]);
    const picked = q.options.filter((o) => ids.includes(o.id));
    if (!picked.length) return;
    // How far this question could have pushed each trait.
    TRAIT_KEYS.forEach((k) => {
      reach[k] += Math.max(0, ...q.options.map((o) => Math.abs(o.traits[k] ?? 0)));
    });
    // Two picks share the question's weight, so picking two never counts double.
    picked.forEach((opt) => {
      Object.entries(opt.traits).forEach(([k, v]) => {
        sum[k as TraitKey] += (v ?? 0) / picked.length;
      });
    });
  });
  const out = {} as TraitVector;
  TRAIT_KEYS.forEach((k) => {
    out[k] = reach[k] ? Math.max(-2, Math.min(2, (sum[k] / reach[k]) * 2 * 1.6)) : 0;
  });
  return out;
}

function dot(a: TraitVector, b: TraitVector): number {
  return TRAIT_KEYS.reduce((acc, k) => acc + a[k] * b[k], 0);
}

/** Cosine similarity: how closely your trait "shape" matches the animal's (-1 … 1). */
function similarity(a: TraitVector, b: TraitVector): number {
  const na = Math.sqrt(dot(a, a));
  const nb = Math.sqrt(dot(b, b));
  return na && nb ? dot(a, b) / (na * nb) : 0;
}

/** similarity 1 → 99%, 0.8 → 89%, 0.5 → 74%. */
const toPercent = (sim: number) => Math.round(Math.max(40, Math.min(99, 50 + sim * 49)));

/**
 * The trait profile of an "average" set of answers (every answer equally likely).
 * Matching compares how you differ from average, so animals near the middle don't win by default.
 */
const AVERAGE_TRAITS: TraitVector = (() => {
  const avg = {} as TraitVector;
  TRAIT_KEYS.forEach((k) => {
    let sum = 0;
    let reach = 0;
    PERSONALITY_QUESTIONS.forEach((q) => {
      sum += q.options.reduce((acc, o) => acc + (o.traits[k] ?? 0), 0) / q.options.length;
      reach += Math.max(0, ...q.options.map((o) => Math.abs(o.traits[k] ?? 0)));
    });
    avg[k] = reach ? (sum / reach) * 2 * 1.6 : 0;
  });
  return avg;
})();

const centred = (v: TraitVector): TraitVector => {
  const out = {} as TraitVector;
  TRAIT_KEYS.forEach((k) => {
    out[k] = v[k] - AVERAGE_TRAITS[k];
  });
  return out;
};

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
  const userTraits = computeTraits(selectedOptions);
  const ranked = ANIMAL_ARCHETYPES.map((a) => ({
    archetype: a,
    sim: similarity(centred(userTraits), ARCHETYPE_TRAITS[a.id] ?? T(0, 0, 0, 0, 0, 0, 0)),
  })).sort((x, y) => y.sim - x.sim);

  const best = ranked[0];
  const animal = ARCHETYPE_TRAITS[best.archetype.id];
  const sharedTraits = TRAITS.map((t) => ({ t, u: userTraits[t.key], a: animal[t.key] }))
    .filter(({ u, a }) => Math.abs(a) >= 1 && Math.sign(u) === Math.sign(a) && Math.abs(u) >= 0.5)
    .sort((x, y) => Math.abs(y.a) + Math.abs(y.u) - (Math.abs(x.a) + Math.abs(x.u)))
    .slice(0, 3)
    .map(({ t, a }) => (a > 0 ? t.high : t.low));

  return {
    match: best.archetype,
    matchPercent: toPercent(best.sim),
    runnerUp: ranked[1].archetype,
    top: ranked.slice(0, 3).map((r) => ({ archetype: r.archetype, percent: toPercent(r.sim) })),
    userTraits,
    sharedTraits,
  };
}
