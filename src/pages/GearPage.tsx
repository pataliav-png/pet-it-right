import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowUpRight, Info, Search, ShieldCheck } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { Button, ButtonLink, Chip, EmptyState, SectionHeader } from '../components/ui';
import { PARTNER_SERVICES } from '../data/guides';
import { ROUTES } from '../routes';
import { AffiliateProduct, Currency, PetCategory, ProductCategory } from '../types';
import { SPECIES } from '../utils/pet';
import { usePageTitle } from '../utils/usePageTitle';

const PRODUCT_TYPES: ProductCategory[] = [
  'Safety & Tech',
  'Food & Treats',
  'Grooming & Health',
  'Beds & Habitat',
  'Leashes & Collars',
  'Toys',
];

const TIER_ORDER: Record<AffiliateProduct['starterTier'], number> = {
  'Mandatory Safety & Health': 0,
  'Daily Care & Nutrition': 1,
  'Enrichment & Comfort': 2,
};

type SortKey = 'essential' | 'price-asc' | 'price-desc' | 'rating';

interface GearPageProps {
  products: AffiliateProduct[];
  currency: Currency;
  kitIds: string[];
  onToggleKit: (id: string) => void;
}

export default function GearPage({ products, currency, kitIds, onToggleKit }: GearPageProps) {
  const [params, setParams] = useSearchParams();
  const pet = SPECIES.find((c) => c === params.get('pet')) as PetCategory | undefined;
  const type = PRODUCT_TYPES.find((t) => t === params.get('type'));
  const query = params.get('q') ?? '';
  const sort = (params.get('sort') as SortKey | null) ?? 'essential';

  usePageTitle(pet ? `${pet} gear` : 'Pet gear', 'Vetted starter gear with the exact store shown before every link.');

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = products.filter(
      (p) =>
        (!pet || p.petCategories.includes(pet)) &&
        (!type || p.category === type) &&
        (!q ||
          p.name.toLowerCase().includes(q) ||
          p.shortNote.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q))
    );
    const cmp: Record<SortKey, (a: AffiliateProduct, b: AffiliateProduct) => number> = {
      essential: (a, b) => TIER_ORDER[a.starterTier] - TIER_ORDER[b.starterTier] || b.rating - a.rating,
      'price-asc': (a, b) => a.priceInr - b.priceInr,
      'price-desc': (a, b) => b.priceInr - a.priceInr,
      rating: (a, b) => b.rating - a.rating,
    };
    return [...filtered].sort(cmp[sort] ?? cmp.essential);
  }, [products, pet, type, query, sort]);

  const hasFilters = Boolean(pet || type || query);

  return (
    <div className="page fade-in">
      <SectionHeader
        as="h1"
        eyebrow="Pet gear"
        title={pet ? `Starter gear for your ${pet.toLowerCase()}` : 'Vetted starter gear'}
        description="Must-haves come first. Every product shows the exact store before you click."
      />

      <div className="gear-trust">
        <span>
          <ShieldCheck size={16} aria-hidden /> Safety items listed first
        </span>
        <span>
          <Info size={16} aria-hidden /> We may earn a small commission on purchases. It never affects rankings.
        </span>
      </div>

      <div className="gear-toolbar">
        <div className="search-wrap gear-toolbar__search">
          <Search size={16} className="search-wrap__icon" aria-hidden />
          <input
            type="search"
            className="search-input"
            placeholder="Search toys, leashes, litter, cages…"
            aria-label="Search gear"
            value={query}
            onChange={(e) => set('q', e.target.value || null)}
          />
        </div>
        <label>
          <span className="sr-only">Sort by</span>
          <select className="form-select" value={sort} onChange={(e) => set('sort', e.target.value === 'essential' ? null : e.target.value)}>
            <option value="essential">Most essential first</option>
            <option value="rating">Highest rated</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
      </div>

      <div className="gear-filters">
        <div className="option-pills" role="group" aria-label="Filter by pet">
          <Chip size="sm" selected={!pet} onClick={() => set('pet', null)}>
            All pets
          </Chip>
          {SPECIES.map((s) => (
            <Chip key={s} size="sm" selected={pet === s} onClick={() => set('pet', s)}>
              {s}
            </Chip>
          ))}
        </div>
        <div className="option-pills" role="group" aria-label="Filter by type">
          <Chip size="sm" selected={!type} onClick={() => set('type', null)}>
            All types
          </Chip>
          {PRODUCT_TYPES.map((t) => (
            <Chip key={t} size="sm" selected={type === t} onClick={() => set('type', t)}>
              {t}
            </Chip>
          ))}
        </div>
      </div>

      <p className="explore__count" aria-live="polite">
        <strong>{list.length}</strong> {list.length === 1 ? 'product' : 'products'}
      </p>

      {list.length === 0 ? (
        <EmptyState
          title="No gear matches"
          description="Try another pet, type or search."
          action={
            hasFilters ? (
              <Button variant="outline" onClick={() => setParams({}, { replace: true })}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ul className="prod-grid">
          {list.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} currency={currency} inKit={kitIds.includes(p.id)} onToggleKit={onToggleKit} />
            </li>
          ))}
        </ul>
      )}

      <section className="partners" aria-labelledby="partners-title">
        <SectionHeader
          id="partners-title"
          as="h2"
          size="md"
          eyebrow="Beyond gear"
          title="Vet care, insurance & fostering"
          actions={
            <ButtonLink to={ROUTES.match} variant="ghost" size="sm">
              Not sure which pet yet? Take the quiz
            </ButtonLink>
          }
        />
        <ul className="partner-grid">
          {PARTNER_SERVICES.map((svc) => (
            <li key={svc.id} className="partner-card">
              <span className="partner-card__cat">{svc.category}</span>
              <h3 className="partner-card__title">{svc.title}</h3>
              <p className="partner-card__desc">{svc.benefit}</p>
              <Button href={svc.partnerUrl} target="_blank" variant="outline" size="sm">
                Visit {svc.partnerName} <ArrowUpRight size={14} aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
