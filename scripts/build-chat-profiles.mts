/** Writes the pet profiles the chatbot reads. Run `npm run chat:profiles` after changing pet data. */
import { writeFileSync } from 'node:fs';
import { PET_PROFILES } from '../src/data/pets';

const out = PET_PROFILES.map((p) => {
  const m = p.monthlyMaintenance;
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    details: {
      about: p.tagline,
      lifespan: p.lifespan,
      size: p.size,
      idealHome: p.idealHome,
      facts: p.facts?.map((f) => `${f.label}: ${f.value}`),
      care: { level: p.careNeeded.level, daily: p.careNeeded.dailyHours, summary: p.careNeeded.summary, routine: p.careNeeded.dailyRoutine },
      upkeep: {
        grooming: p.maintenanceLevel.grooming,
        shedding: p.maintenanceLevel.shedding,
        space: p.maintenanceLevel.spaceNeeded,
        climate: p.maintenanceLevel.climateNotes,
      },
      costs: { monthlyInr: [m.inrMin, m.inrMax], monthlyUsd: [m.usdMin, m.usdMax], setupInr: m.setupInr, setupUsd: m.setupUsd },
      maxHoursAlone: p.matchingProfile.maxHoursAlone,
      vaccines: p.vaccinations.schedule.map((v) => `${v.timing}: ${v.vaccine}`),
      vetVisits: p.vaccinations.vetFrequency,
      goodSide: p.bestCaseScenarios,
      hardSide: p.worstCaseScenarios,
    },
  };
});
writeFileSync('supabase/functions/pet-chat/profiles.json', JSON.stringify(out));
console.log(`${out.length} profiles written`);
