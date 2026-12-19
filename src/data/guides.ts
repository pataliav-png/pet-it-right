import { EditorialGuide, PartnerService } from '../types';

export const EDITORIAL_GUIDES: EditorialGuide[] = [
  {
    id: 'guide-balcony-net',
    tag: 'High-Rise Safety',
    readTime: '3 min read',
    title: 'Why Unnetted Apartment Balconies Are the #1 Hidden Danger for Cats & Small Pets',
    hook: 'Even calm indoor cats lose balance chasing a pigeon or moth from the 4th or 12th floor. One ₹1,500 safety mesh prevents tragic High-Rise Syndrome.',
    keyTakeaways: [
      'Cats do not understand glass-free heights when locked onto moving prey.',
      'UV-stabilized invisible nylon netting preserves apartment views and satisfies RWA rules.',
      'Install nets across balconies AND sliding utility windows before adoption day.',
    ],
    relatedPetId: 'indie-cat',
    recommendedProductId: 'prod-cat-balcony-net',
  },
  {
    id: 'guide-stair-joints',
    tag: 'Floor & Breed Ethics',
    readTime: '4 min read',
    title: 'The 4th-Floor Walk-Up Trap: Why Heavy Breeds & No-Lift Buildings Clash',
    hook: 'A 32 kg Golden Retriever puppy feels easy to carry at 3 months—until senior arthritis or a leg injury hits on the 4th floor with no elevator.',
    keyTakeaways: [
      'Climbing 3–4 flights of stairs multiple times daily accelerates hip and elbow dysplasia.',
      'Without an elevator, sudden vet emergencies become physically impossible for solo owners.',
      'For upper walk-ups, choose compact dogs (<8 kg) or indoor cats—or wait for a lift building.',
    ],
    relatedPetId: 'golden-retriever',
    recommendedProductId: 'prod-dog-ortho-bed',
  },
  {
    id: 'guide-tiny-cages-bowls',
    tag: 'Small Pet & Fish Myth-Buster',
    readTime: '3 min read',
    title: 'Stop Buying Tiny Round Bird Cages & 1-Liter Betta Bowls',
    hook: 'Pet shops sell "starter bowls" and round cages because they look cheap on shelves—yet both cause chronic pain, ammonia poisoning, and early death.',
    keyTakeaways: [
      'Betta fish need a minimum 10-gallon cycled, heated tank—not a flower vase.',
      'Budgies and cockatiels need wide horizontal bars (30"+) to stretch wings properly.',
      'Syrian hamsters need deep paper bedding to burrow and a 10-inch solid wheel for straight spines.',
    ],
    relatedPetId: 'planted-betta-aquascape',
    recommendedProductId: 'prod-aqua-tank-kit',
  },
  {
    id: 'guide-indie-vs-foreign',
    tag: 'Climate & Vet Reality',
    readTime: '4 min read',
    title: 'Indie Dogs vs. Double-Coated Breeds in Warm Climates: The True 10-Year Cost',
    hook: 'Foreign breeds often carry 2x–3x higher grooming, AC cooling, and genetic vet bills, while climate-adapted Indie companions thrive naturally.',
    keyTakeaways: [
      'Short single coats shed far less and resist heatstroke in tropical summers.',
      'Hybrid/Indie genetics avoid common breed-specific hip, heart, and skin disorders.',
      'Saving ₹4,000–₹8,000/month in grooming & AC lets you invest in top nutrition and emergency reserves.',
    ],
    relatedPetId: 'indie-dog',
    recommendedProductId: 'prod-dog-harness',
  },
];

export const PARTNER_SERVICES: PartnerService[] = [
  {
    id: 'partner-insurance',
    title: 'Accident, Surgery & Illness Pet Insurance',
    category: 'Pet Insurance',
    description:
      'Protects you against worst-case ₹35,000–₹80,000 ($700–$2,500) emergency surgeries, Parvo/tick fever hospitalizations, and fracture repairs.',
    benefit: 'Highest-impact protection against financial pet abandonment',
    partnerName: 'Bajaj Allianz / Digit / Lemonade Pet',
    destinationDomain: 'pet-insurance-partner.example',
    partnerUrl: 'https://www.google.com/search?q=pet+health+insurance+plans',
    badge: 'Smart Financial Shield',
  },
  {
    id: 'partner-televet',
    title: '24/7 Video Vet & New-Parent Triage',
    category: '24/7 Tele-Vet',
    description:
      'Instant advice at midnight before rushing to an emergency clinic—ideal for vaccine schedules, sudden vomiting, or diet transitions.',
    benefit: 'Cuts first-year panic vet trips & catches early symptoms',
    partnerName: 'Supertails / Vetster Online',
    destinationDomain: 'supertails.com',
    partnerUrl: 'https://supertails.com/pages/online-vet-consultation?utm_source=petitright',
    badge: 'First-Year Essential',
  },
  {
    id: 'partner-foster',
    title: 'Test-Drive Readiness: Weekend Foster Program',
    category: 'Adoption & Foster',
    description:
      'Not 100% sure your household is ready? Foster a local rescue for 7–14 days before committing for 15 years.',
    benefit: 'Zero-regret way to verify your real schedule & allergies',
    partnerName: 'Local Shelter & NGO Network',
    destinationDomain: 'petfinder.com',
    partnerUrl: 'https://www.petfinder.com/adopt-or-get-involved/fostering-pets/',
    badge: 'Ethical Trial',
  },
];
