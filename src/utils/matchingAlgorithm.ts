import { PetMatchResult, PetProfile, QuizAnswers } from '../types';

const BUDGET_RANK: Record<QuizAnswers['monthlyBudgetTier'], number> = {
  budget: 1,
  moderate: 2,
  premium: 3,
};

const TIME_TO_MINUTES: Record<QuizAnswers['dailyTimeMinutes'], number> = {
  '15': 15,
  '45': 45,
  '90': 90,
  '120+': 135,
};

// Small realism calibration based on care complexity & exotic vet accessibility
const REALISM_OFFSET: Record<string, number> = {
  'indie-cat': 2,
  'indie-dog': 2,
  'british-shorthair': 2,
  'companion-small-dog': 1,
  'pomeranian-spitz': 1,
  'toy-poodle': 1,
  'planted-betta-aquascape': 1,
  'zebra-finch': 1,
  'corn-snake': 0,
  'labrador-retriever': 0,
  'beagle': 0,
  'siamese-cat': 0,
  'budgerigar': 0,
  'budgie-cockatiel': 0,
  'guinea-pig': 0,
  'leopard-gecko': 0,
  'syrian-hamster': 0,
  'cocker-spaniel': -1,
  'dachshund': -1,
  'scottish-fold': -1,
  'maine-coon': -1,
  'bearded-dragon': -1,
  'lovebird-pair': -1,
  'fancy-goldfish': -1,
  'fluffy-indoor-cat': -1,
  'golden-retriever': -1,
  'german-shepherd': -2,
  'doberman': -2,
  'persian-cat': -2,
  'pug': -2,
  'french-bulldog': -2,
  'bengal-cat': -2,
  'sphynx-cat': -2,
  'indian-ringneck': -2,
  'chinchilla': -2,
  'house-rabbit': -2,
  'pygmy-hedgehog': -2,
  'hermanns-tortoise': -2,
  'siberian-husky': -3,
  'sugar-glider': -4,
};

function getEstimatedAloneHours(answers: QuizAnswers): number {
  const baseHours =
    answers.workStatus === 'wfh'
      ? 1.5
      : answers.workStatus === 'homemaker_retired'
        ? 1.5
        : answers.workStatus === 'student_flexible'
          ? 4.5
          : answers.workStatus === 'hybrid'
            ? 6
            : 9.5; // full_time_out

  if (answers.householdSize === '1') return baseHours;
  if (answers.householdSize === '2') return Math.max(1, baseHours - 1.5);
  if (answers.householdSize === '3-4') return Math.max(1, baseHours - 3);
  return Math.max(1, baseHours - 4.5);
}

export function evaluatePetMatches(answers: QuizAnswers, pets: PetProfile[]): PetMatchResult[] {
  const userMinutes = TIME_TO_MINUTES[answers.dailyTimeMinutes];
  const userBudgetRank = BUDGET_RANK[answers.monthlyBudgetTier];
  const aloneHours = getEstimatedAloneHours(answers);

  const isHighFloor = answers.floorLevel === '4-10' || answers.floorLevel === '11+';
  const isUpperFloor = answers.floorLevel !== 'ground';

  const results: PetMatchResult[] = pets.map((pet) => {
    const mp = pet.matchingProfile;
    let score = 0;
    const reasonsPositive: string[] = [];
    const warnings: string[] = [];
    const actionPlanToQualify: string[] = [];
    let hardGuardrailTriggered = false;
    let sufferingRiskNote: string | undefined;

    // 1. HOME & TERRITORY FIT (0 to 22 pts)
    if (!mp.allowedHomes.includes(answers.homeType)) {
      score -= 10;
      warnings.push(
        `A ${answers.homeType} rarely gives enough space or outdoor light for a ${pet.name.split('(')[0].trim().toLowerCase()}.`
      );
      if (pet.id === 'golden-retriever' || pet.id === 'hermanns-tortoise') {
        hardGuardrailTriggered = true;
        sufferingRiskNote =
          pet.id === 'golden-retriever'
            ? 'Large active dogs in cramped studio flats suffer pacing stress and joint stiffness.'
            : 'Tortoises need wide sunlit enclosures or gardens—small studios cause shell deformity.';
      }
      actionPlanToQualify.push('Wait until you move into a larger apartment or ground-floor house.');
    } else if (answers.homeType === 'bungalow') {
      score += pet.id === 'golden-retriever' || pet.id === 'indie-dog' || pet.id === 'hermanns-tortoise' ? 22 : 19;
      reasonsPositive.push('Your bungalow gives comfortable space and natural outdoor/sun access.');
    } else if (answers.homeType === 'apartment') {
      if (pet.id === 'golden-retriever') {
        score += 14;
      } else if (pet.id === 'hermanns-tortoise') {
        score += answers.hasSafetySetup && answers.floorLevel === 'ground' ? 17 : 8;
        if (isUpperFloor) {
          warnings.push('Upper-floor apartments require a large indoor UV tortoise table (6x3 ft).');
        }
      } else {
        score += 21;
        reasonsPositive.push('Well-sized for an apartment lifestyle.');
      }
    } else {
      // Studio
      score += pet.category === 'Aquatic' || pet.id === 'leopard-gecko' || pet.id === 'syrian-hamster' ? 22 : 15;
      if (pet.id === 'sugar-glider') {
        score -= 8;
        warnings.push('Loud 2 AM noises & tall aviary cage overwhelm a single-room studio.');
      } else if (pet.category === 'Aquatic' || pet.id === 'leopard-gecko' || pet.id === 'syrian-hamster') {
        reasonsPositive.push('Compact habitat fits comfortably inside a studio.');
      }
    }

    // 2. FLOOR, ELEVATOR & SAFETY FIT (0 to 18 pts)
    if (mp.floorSensitivity === 'ground_or_lift_strongly_preferred') {
      if (isHighFloor && !answers.hasElevator) {
        score -= 22;
        hardGuardrailTriggered = true;
        warnings.push(`Floor ${answers.floorLevel} without a lift makes 2–3 daily walks unsustainable as a heavy dog ages.`);
        actionPlanToQualify.push('Move to a ground floor or elevator building before adopting a large dog.');
        sufferingRiskNote =
          'High stairs without an elevator damage heavy dogs’ joints and block emergency transport.';
      } else if (answers.floorLevel === '1-3' && !answers.hasElevator) {
        score += 4;
        warnings.push('Daily walk-up stairs strain senior dog hips and elbows over time.');
      } else if (answers.floorLevel === 'ground') {
        score += 18;
        reasonsPositive.push('Ground-floor access keeps daily walks effortless and joint-safe.');
      } else {
        score += 15;
        reasonsPositive.push('Elevator access keeps high-floor outings manageable.');
      }
    } else if (mp.floorSensitivity === 'lift_needed_high_floor') {
      if (isHighFloor && !answers.hasElevator) {
        score -= 14;
        warnings.push(`Climbing ${answers.floorLevel} floors without a lift multiple times a day causes burnout.`);
        actionPlanToQualify.push('Choose a lift-equipped building or ground/lower floor.');
      } else {
        score += 17;
        reasonsPositive.push('Floor and lift setup supports regular outdoor walks.');
      }
    } else if (mp.floorSensitivity === 'balcony_net_needed') {
      if (isUpperFloor && !answers.hasSafetySetup) {
        score += 4;
        warnings.push(`On floor ${answers.floorLevel}, invisible balcony/window netting is mandatory before Day 1.`);
        actionPlanToQualify.push('Install UV-stabilized balcony safety netting before bringing the pet home.');
        sufferingRiskNote =
          sufferingRiskNote ||
          'Unnetted upper-floor balconies cause fatal "High-Rise Syndrome" falls.';
      } else {
        score += 18;
        reasonsPositive.push(
          isUpperFloor
            ? 'Your balcony safety netting protects against high-floor falls.'
            : 'Ground-floor/safe setup eliminates balcony fall risks.'
        );
      }
    } else {
      score += 17;
    }

    // 3. WORK SCHEDULE & ALONE-TIME FIT (0 to 22 pts)
    const aloneMargin = mp.maxHoursAlone - aloneHours;
    if (aloneMargin >= 4) {
      score += 22;
      reasonsPositive.push(
        answers.householdSize === '1'
          ? 'Handles solo workdays peacefully without separation distress.'
          : `Your ${answers.householdSize}-person home keeps company well within healthy limits.`
      );
    } else if (aloneMargin >= 0.5) {
      score += 17;
      reasonsPositive.push('Daily alone time fits comfortably within this pet’s healthy limit.');
    } else if (aloneMargin >= -1.5) {
      score += 8;
      warnings.push(`~${aloneHours.toFixed(1)} hrs alone is close to the max safe limit (${mp.maxHoursAlone} hrs).`);
      actionPlanToQualify.push(`Keep solo stretches under ${mp.maxHoursAlone} hrs with a midday check-in.`);
    } else {
      const gap = Math.abs(aloneMargin);
      score -= Math.min(24, Math.round(gap * 6));
      warnings.push(`~${aloneHours.toFixed(1)} hrs/day alone exceeds this pet’s healthy limit (${mp.maxHoursAlone} hrs).`);
      actionPlanToQualify.push(`Arrange a midday walker, family overlap, or WFH days so alone time stays ≤${mp.maxHoursAlone} hrs.`);
      if (gap >= 2.5 && (pet.category === 'Dog' || pet.id === 'sugar-glider')) {
        hardGuardrailTriggered = true;
        sufferingRiskNote =
          sufferingRiskNote ||
          'Social dogs and colony gliders left isolated all workday suffer severe separation anxiety.';
      }
    }

    // 4. DAILY ACTIVE TIME COMMITMENT (0 to 18 pts)
    const timeRatio = userMinutes / mp.minDailyMinutes;
    if (timeRatio >= 1.5) {
      score += 18;
      reasonsPositive.push(`Your ${userMinutes}+ mins/day easily covers their ${pet.careNeeded.dailyHours} care.`);
    } else if (timeRatio >= 1.0) {
      score += 14;
      reasonsPositive.push(`Your daily time (${userMinutes} mins) meets their routine needs.`);
    } else if (timeRatio >= 0.65) {
      score += 5;
      warnings.push(`Requires ${pet.careNeeded.dailyHours}, slightly above your ${userMinutes} mins/day.`);
      actionPlanToQualify.push(`Free up ${mp.minDailyMinutes} mins daily consistently before adopting.`);
    } else {
      score -= 16;
      warnings.push(`Needs ${pet.careNeeded.dailyHours}, far more than your ${userMinutes} mins/day.`);
      actionPlanToQualify.push(`Adjust daily schedule to commit at least ${mp.minDailyMinutes} mins/day.`);
      if (mp.minDailyMinutes - userMinutes >= 45) {
        hardGuardrailTriggered = true;
        sufferingRiskNote =
          sufferingRiskNote ||
          'Chronic lack of daily stimulation and exercise leads to depression and behavioral issues.';
      }
    }

    // 5. MONTHLY BUDGET & EMERGENCY BUFFER FIT (0 to 12 pts)
    const petBudgetRank = BUDGET_RANK[mp.minBudgetTier];
    const budgetDiff = userBudgetRank - petBudgetRank;
    if (budgetDiff >= 1) {
      score += 12;
      reasonsPositive.push('Comfortably within your monthly budget & vet emergency cushion.');
    } else if (budgetDiff === 0) {
      score += 10;
      reasonsPositive.push('Monthly maintenance matches your selected budget tier.');
    } else if (budgetDiff === -1) {
      score += 1;
      warnings.push(`Monthly upkeep & vet bills can stretch a ${answers.monthlyBudgetTier} budget.`);
      actionPlanToQualify.push('Set aside the emergency vet buffer before bringing this pet home.');
    } else {
      score -= 16;
      hardGuardrailTriggered = true;
      warnings.push(`High monthly cost & emergency vet bills clash with a ${answers.monthlyBudgetTier} budget.`);
      actionPlanToQualify.push('Build dedicated monthly savings + emergency reserve first.');
      sufferingRiskNote =
        sufferingRiskNote ||
        'Unexpected vet bills are a leading cause of medical neglect and surrender.';
    }

    // 6. HOUSEHOLD MEMBERS, CLEANLINESS & SPECIES CALIBRATION (0 to 8 pts + penalties)
    if (answers.householdMembers === 'young_kids' || answers.householdMembers === 'mixed_family') {
      if (mp.kidFriendlyScore <= 4) {
        score -= 14;
        warnings.push('Too delicate or spiky/nocturnal for households with young children.');
      } else if (mp.kidFriendlyScore >= 8) {
        score += 4;
        reasonsPositive.push('Patient, family-safe temperament around respectful kids.');
      } else {
        score += 1;
      }
    } else {
      score += 3;
    }

    if (answers.householdMembers === 'elderly' || answers.householdMembers === 'mixed_family') {
      if (mp.elderlyFriendlyScore <= 5) {
        score -= 8;
        warnings.push('High physical demand or late-night upkeep can tire senior family members.');
      } else if (mp.elderlyFriendlyScore >= 9) {
        score += 3;
      }
    } else {
      score += 2;
    }

    if (answers.cleanlinessTolerance === 'strict') {
      if (mp.cleanlinessRequirement === 'strict') {
        score += 4;
        reasonsPositive.push('Clean, low-odor profile suits strict indoor tidiness.');
      } else if (mp.cleanlinessRequirement === 'moderate') {
        score -= 4;
      } else {
        score -= 16;
        warnings.push('Heavy shedding or messy food splatters clash with strict cleanliness preferences.');
      }
    } else {
      score += 3;
    }

    // Solo-owner nuance
    if (answers.householdSize === '1' && !mp.soloOwnerFriendly) {
      score -= 6;
      warnings.push('Strongly benefits from a 2+ person household to share daily care.');
    } else if (answers.householdSize === '1' && pet.category === 'Dog') {
      reasonsPositive.push(
        answers.identity === 'female' || answers.identity === 'other'
          ? 'Solo-walk tip: stick to well-lit paths with a reflective no-pull harness.'
          : 'Solo-owner tip: arrange a backup neighbor/dog-walker for sick days.'
      );
    }

    // Realism calibration offset
    score += REALISM_OFFSET[pet.id] ?? 0;

    const clampedScore = Math.max(14, Math.min(97, Math.round(score)));

    let verdict: PetMatchResult['verdict'];
    if (hardGuardrailTriggered || clampedScore < 52) {
      verdict = 'Not Recommended Right Now';
    } else if (clampedScore >= 82 && warnings.length === 0) {
      verdict = 'Ideal Deserve Match';
    } else if (clampedScore >= 68) {
      verdict = 'Good Fit With Care';
    } else {
      verdict = 'Stretch — Needs Adjustments';
    }

    return {
      pet,
      score: clampedScore,
      verdict,
      reasonsPositive: reasonsPositive.slice(0, 3),
      warnings,
      actionPlanToQualify: Array.from(new Set(actionPlanToQualify)),
      sufferingRiskNote,
    };
  });

  return results.sort((a, b) => b.score - a.score);
}
