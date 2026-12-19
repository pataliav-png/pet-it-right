import { PetCategory, PetProfile } from '../types';

/** "Golden Retriever / High-Energy Family Dog" or "Gecko (Desert Reptile)" -> the first part. */
export const shortName = (pet: Pick<PetProfile, 'name'>) => pet.name.split('(')[0].split(' / ')[0].trim();

/** CSS modifier for species colors, e.g. "species--small-pet". */
export const speciesClass = (category: string) =>
  `species--${category.toLowerCase().replace(/\s+/g, '-')}`;

export const SPECIES: PetCategory[] = ['Dog', 'Cat', 'Bird', 'Small Pet', 'Aquatic', 'Exotic', 'Farm', 'Insect'];

export const CARE_LEVELS: PetProfile['careNeeded']['level'][] = ['Low', 'Moderate', 'High', 'Very High'];

export const careRank = (pet: PetProfile) => CARE_LEVELS.indexOf(pet.careNeeded.level);

export const avgMonthly = (pet: PetProfile) => {
  const m = pet.monthlyMaintenance;
  return { inr: Math.round((m.inrMin + m.inrMax) / 2), usd: Math.round((m.usdMin + m.usdMax) / 2) };
};

export const yearOneCost = (pet: PetProfile) => {
  const m = pet.monthlyMaintenance;
  const avg = avgMonthly(pet);
  return {
    inr: m.setupInr + avg.inr * 12 + m.firstYearMedicalInr,
    usd: m.setupUsd + avg.usd * 12 + m.firstYearMedicalUsd,
  };
};

export const isApartmentFriendly = (pet: PetProfile) =>
  pet.matchingProfile.allowedHomes.includes('apartment');

export type FitTone = 'success' | 'warning' | 'danger';
export const fitTone = (score: number): FitTone => (score >= 80 ? 'success' : score >= 65 ? 'warning' : 'danger');
