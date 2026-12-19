import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { PetCard } from '../components/PetCard';
import { Button, ButtonLink, Chip, Drawer, EmptyState, SectionHeader } from '../components/ui';
import { PET_PROFILES } from '../data/pets';
import { ROUTES } from '../routes';
import { Currency, PetMatchResult, PetProfile } from '../types';
import { avgMonthly, CARE_LEVELS, careRank, isApartmentFriendly, SPECIES } from '../utils/pet';
import { usePageTitle } from '../utils/usePageTitle';

type SortKey = 'fit' | 'name' | 'cost-asc' | 'cost-desc' | 'care-asc';

const BUDGETS = [
  { value: 'budget', inrLabel: 'Under ₹3.5k', usdLabel: 'Under $50', inr: 3500 },
  { value: 'moderate', inrLabel: 'Under ₹8k', usdLabel: 'Under $120', inr: 8000 },
] as const;

interface PetsPageProps {
  currency: Currency;
  /** Present only once the visitor has taken the quiz. */
  matchResults?: PetMatchResult[];
}

export default function PetsPage({ currency, matchResults }: PetsPageProps) {
  usePageTitle('Explore pets', `Care level, monthly cost and realities for ${PET_PROFILES.length} breeds and species.`);
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const species = params.getAll('species');
  /** Types (Cattle, Lizard…) available within the chosen species. */
  const typeOptions = useMemo(() => {
    if (species.length === 0) return [];
    const seen = new Map<string, number>();
    PET_PROFILES.forEach((p) => {
      if (p.group && species.includes(p.category)) seen.set(p.group, (seen.get(p.group) ?? 0) + 1);
    });
    return [...seen.entries()];
  }, [species.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps
  const types = params.getAll('type').filter((t) => typeOptions.some(([g]) => g === t));
  const care = params.getAll('care');
  const budget = params.get('budget');
  const apartment = params.get('apartment') === '1';
  const query = params.get('q') ?? '';
  const scores = useMemo(
    () => (matchResults ? Object.fromEntries(matchResults.map((r) => [r.pet.id, r.score])) : undefined),
    [matchResults]
  );
  const sort = (params.get('sort') as SortKey | null) ?? (scores ? 'fit' : 'name');

  const update = (mutate: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(params);
    mutate(next);
    setParams(next, { replace: true });
  };

  const toggleMulti = (key: string, value: string) =>
    update((p) => {
      const current = p.getAll(key);
      p.delete(key);
      const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
      next.forEach((v) => p.append(key, v));
    });

  const setSingle = (key: string, value: string | null) =>
    update((p) => {
      if (value) p.set(key, value);
      else p.delete(key);
    });

  const clearAll = () => setParams(new URLSearchParams(sort !== 'name' && sort !== 'fit' ? { sort } : {}), { replace: true });

  const pets = useMemo(() => {
    const q = query.trim().toLowerCase();
    const maxInr = BUDGETS.find((b) => b.value === budget)?.inr;
    const list = PET_PROFILES.filter(
      (p) =>
        (species.length === 0 || species.includes(p.category)) &&
        (types.length === 0 || (p.group !== undefined && types.includes(p.group))) &&
        (care.length === 0 || care.includes(p.careNeeded.level)) &&
        (!maxInr || p.monthlyMaintenance.inrMin <= maxInr) &&
        (!apartment || isApartmentFriendly(p)) &&
        (!q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || (p.group ?? '').toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q) || (p.facts ?? []).some((f) => f.value.toLowerCase().includes(q)))
    );
    const cmp: Record<SortKey, (a: PetProfile, b: PetProfile) => number> = {
      fit: (a, b) => (scores?.[b.id] ?? 0) - (scores?.[a.id] ?? 0),
      name: (a, b) => a.name.localeCompare(b.name),
      'cost-asc': (a, b) => avgMonthly(a).inr - avgMonthly(b).inr,
      'cost-desc': (a, b) => avgMonthly(b).inr - avgMonthly(a).inr,
      'care-asc': (a, b) => careRank(a) - careRank(b),
    };
    return [...list].sort(cmp[sort] ?? cmp.name);
  }, [species, types, care, budget, apartment, query, sort, scores]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeCount = species.length + types.length + care.length + (budget ? 1 : 0) + (apartment ? 1 : 0);
  const countFor = (cat: string) => PET_PROFILES.filter((p) => p.category === cat).length;

  const filters = (
    <div className="filters">
      <fieldset className="filters__group">
        <legend className="filters__title">Species</legend>
        {SPECIES.map((cat) => (
          <label key={cat} className="filters__check">
            <input type="checkbox" checked={species.includes(cat)} onChange={() => toggleMulti('species', cat)} />
            <span>{cat}</span>
            <span className="filters__count">{countFor(cat)}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="filters__group">
        <legend className="filters__title">Care needed</legend>
        <div className="filters__chips">
          {CARE_LEVELS.map((lvl) => (
            <Chip key={lvl} size="sm" selected={care.includes(lvl)} onClick={() => toggleMulti('care', lvl)}>
              {lvl}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset className="filters__group">
        <legend className="filters__title">Monthly budget</legend>
        <label className="filters__check">
          <input type="radio" name="budget" checked={!budget} onChange={() => setSingle('budget', null)} />
          <span>Any budget</span>
        </label>
        {BUDGETS.map((b) => (
          <label key={b.value} className="filters__check">
            <input type="radio" name="budget" checked={budget === b.value} onChange={() => setSingle('budget', b.value)} />
            <span>{currency === 'INR' ? b.inrLabel : b.usdLabel}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="filters__group">
        <legend className="filters__title">Home</legend>
        <label className="filters__check">
          <input type="checkbox" checked={apartment} onChange={(e) => setSingle('apartment', e.target.checked ? '1' : null)} />
          <span>Apartment-friendly</span>
        </label>
      </fieldset>

      {activeCount > 0 && (
        <Button variant="ghost" size="sm" onClick={clearAll}>
          <X size={14} aria-hidden /> Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="page fade-in">
      <SectionHeader
        as="h1"
        eyebrow="Pet encyclopedia"
        title="Explore pets"
        description={`${PET_PROFILES.length} profiles covering daily care, real costs, vaccinations, and best- and worst-case scenarios.`}
      />

      {!scores && (
        <div className="explore-hint">
          <span>Want to see how well each pet fits your life?</span>
          <ButtonLink to={ROUTES.match} size="sm">
            Take the 30-second quiz
          </ButtonLink>
        </div>
      )}

      <div className="explore">
        <aside className="explore__sidebar" aria-label="Filters">
          {filters}
        </aside>

        <div className="explore__main">
          <div className="explore__toolbar">
            <div className="search-wrap explore__search">
              <Search size={16} className="search-wrap__icon" aria-hidden />
              <input
                type="search"
                className="search-input"
                placeholder="Search breeds, species or traits…"
                aria-label="Search pets"
                value={query}
                onChange={(e) => setSingle('q', e.target.value || null)}
              />
            </div>
            <Button variant="outline" className="explore__filter-btn" onClick={() => setFiltersOpen(true)}>
              <SlidersHorizontal size={16} aria-hidden /> Filters{activeCount > 0 ? ` (${activeCount})` : ''}
            </Button>
            <label className="explore__sort">
              <span className="sr-only">Sort by</span>
              <select
                className="form-select"
                value={sort}
                onChange={(e) => setSingle('sort', e.target.value)}
              >
                {scores && <option value="fit">Best fit for me</option>}
                <option value="name">Name A–Z</option>
                <option value="cost-asc">Lowest monthly cost</option>
                <option value="cost-desc">Highest monthly cost</option>
                <option value="care-asc">Easiest care first</option>
              </select>
            </label>
          </div>

          {typeOptions.length > 1 && (
            <div className="explore__types" role="group" aria-label="Filter by type">
              <Chip size="sm" selected={types.length === 0} onClick={() => update((p) => p.delete('type'))}>
                All types
              </Chip>
              {typeOptions.map(([g, n]) => (
                <Chip key={g} size="sm" selected={types.includes(g)} onClick={() => toggleMulti('type', g)}>
                  {g} <span className="explore__type-count">{n}</span>
                </Chip>
              ))}
            </div>
          )}

          <p className="explore__count" aria-live="polite">
            Showing <strong>{pets.length}</strong> of {PET_PROFILES.length} pets
          </p>

          {pets.length === 0 ? (
            <EmptyState
              title="No pets match these filters"
              description="Try removing a filter or searching for something shorter."
              action={
                <Button variant="outline" onClick={clearAll}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <ul className="pet-grid">
              {pets.map((pet) => (
                <li key={pet.id}>
                  <PetCard pet={pet} currency={currency} score={scores?.[pet.id]} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <Drawer open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters">
        {filters}
        <div className="filters__done">
          <Button block onClick={() => setFiltersOpen(false)}>
            Show {pets.length} pets
          </Button>
        </div>
      </Drawer>
    </div>
  );
}
