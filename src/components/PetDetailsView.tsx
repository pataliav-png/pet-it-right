import { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Home,
  Lightbulb,
  MessageCircleQuestion,
  Scale,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { PET_PROFILES } from '../data/pets';
import { ROUTES } from '../routes';
import { AffiliateProduct, Currency, PetMatchResult, PetProfile } from '../types';
import { formatMoney, formatMoneyRange } from '../utils/format';
import { shortName, speciesClass, yearOneCost } from '../utils/pet';
import { isChatEnabled } from '../lib/petChat';
import { useAskChat } from './ask/AskChat';
import { FitScoreRing } from './PetArtwork';
import { ProductCard } from './ProductCard';
import { PetKitSection } from './PetKitSection';
import { PetCarousel } from './PetCarousel';
import {
  Breadcrumbs,
  Button,
  ButtonLink,
  Callout,
  Card,
  CardTitle,
  cx,
  EmptyState,
  Meter,
  Stat,
  Tag,
} from './ui';

interface PetDetailsViewProps {
  pet: PetProfile;
  products: AffiliateProduct[];
  currency: Currency;
  /** Present only once the visitor has taken the quiz. */
  matchInfo?: PetMatchResult;
  scores?: Record<string, number>;
  kitIds: string[];
  onToggleKit: (productId: string) => void;
  ownedIds: string[];
  onToggleOwned: (productId: string) => void;
}

const SECTIONS = [
  { id: 'facts', label: 'Breed facts' },
  { id: 'care', label: 'Daily care' },
  { id: 'costs', label: 'Costs' },
  { id: 'health', label: 'Vaccines' },
  { id: 'realities', label: 'Realities' },
  { id: 'kit', label: 'Starter kit' },
  { id: 'gear', label: 'Gear' },
] as const;
const SECTION_IDS = SECTIONS.map((s) => s.id);

/** Highlights the section currently in view. */
function useScrollSpy(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join('|');
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // The last section whose top has passed the sticky header + section nav.
        const nav = document.querySelector('.section-nav');
        const line = (nav?.getBoundingClientRect().bottom ?? 120) + 48;
        let current = ids[0];
        for (const id of ids) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= line) current = id;
        }
        setActive(current);
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

export function PetDetailsView({
  pet,
  products,
  currency,
  matchInfo,
  scores,
  kitIds,
  onToggleKit,
  ownedIds,
  onToggleOwned,
}: PetDetailsViewProps) {
  const activeSection = useScrollSpy(SECTION_IDS);
  const ask = useAskChat();
  const name = shortName(pet);
  const linkedProducts = products.filter(
    (prod) => pet.linkedProductIds.includes(prod.id) || prod.featuredForPetIds.includes(pet.id)
  );
  // Reuse the affiliate tag the product links already carry.
  const amazonTag = (() => {
    try {
      return new URL(products.find((p) => p.destinationDomain.includes('amazon'))?.affiliateUrl || '').searchParams.get('tag') || '';
    } catch {
      return '';
    }
  })();
  const similar = PET_PROFILES.filter((p) => p.category === pet.category && p.id !== pet.id);
  const compareIds = [pet.id, ...similar.slice(0, 2).map((p) => p.id)];

  const fmt = (inr: number, usd: number) => formatMoney(inr, usd, currency);
  const mm = pet.monthlyMaintenance;
  const yearOne = yearOneCost(pet);
  const monthlyRange = formatMoneyRange(mm.inrMin, mm.inrMax, mm.usdMin, mm.usdMax, currency);

  return (
    <article className={cx('pet-profile', 'species', speciesClass(pet.category))}>
      <Breadcrumbs
        items={[
          { label: 'Explore pets', to: ROUTES.pets },
          { label: pet.category, to: `${ROUTES.pets}?species=${encodeURIComponent(pet.category)}` },
          { label: name },
        ]}
      />

      {/* Hero */}
      <header className="profile-hero">
        <div className="profile-hero__media">
          <img src={pet.imageUrl} alt={pet.name} />
          <span className="species-tag species-tag--overlay">{pet.category}</span>
        </div>

        <div className="profile-hero__body">
          <span className="profile-hero__meta">
            {pet.size} · {pet.lifespan}
          </span>
          <h1 className="profile-hero__name">{pet.name}</h1>
          <p className="profile-hero__tagline">{pet.tagline}</p>

          <div className="profile-hero__stats">
            <Stat icon={<Wallet size={14} aria-hidden />} label="Monthly" value={`${monthlyRange}`} />
            <Stat icon={<Clock size={14} aria-hidden />} label="Daily time" value={pet.careNeeded.dailyHours} />
            <Stat icon={<CalendarClock size={14} aria-hidden />} label="First year" value={fmt(yearOne.inr, yearOne.usd)} />
            <Stat icon={<Home size={14} aria-hidden />} label="Ideal home" value={pet.idealHome} />
          </div>

          {matchInfo ? (
            <a href="#fit" className="fit-summary">
              <FitScoreRing score={matchInfo.score} size={56} />
              <span>
                <strong>{matchInfo.verdict}</strong>
                <span className="fit-summary__hint">See why for your home</span>
              </span>
              <ArrowRight size={16} aria-hidden className="fit-summary__arrow" />
            </a>
          ) : (
            <div className="fit-summary fit-summary--empty">
              <span>
                <strong>How well does a {name} fit your life?</strong>
                <span className="fit-summary__hint">Answer 9 quick questions to get a fit score.</span>
              </span>
              <ButtonLink to={ROUTES.match} size="sm">
                Take the quiz
              </ButtonLink>
            </div>
          )}

          <div className="profile-hero__actions">
            {isChatEnabled && (
              <Button onClick={() => ask({ petId: pet.id })}>
                <MessageCircleQuestion size={16} aria-hidden /> Ask about {name}
              </Button>
            )}
            <ButtonLink to={ROUTES.compareWith(compareIds)} variant="outline">
              <Scale size={15} aria-hidden /> Compare with similar
            </ButtonLink>
            <ButtonLink to={ROUTES.gearFor(pet.category)} variant="ghost">
              <ShoppingBag size={15} aria-hidden /> {pet.category} gear
            </ButtonLink>
          </div>
        </div>
      </header>

      <div className="meters-row">
        <Meter label="Caring" value={pet.caringLevel.score} caption={pet.caringLevel.label} tone="highlight" />
        <Meter label="Attention span" value={pet.attentionSpan.score} caption={pet.attentionSpan.label} tone="brand" />
        <Meter label="Adorable factor" value={pet.adorableFactor.score} caption={pet.adorableFactor.label} tone="accent" />
      </div>

      {/* Section nav */}
      <nav className="section-nav" aria-label="On this page">
        <ul>
          {SECTIONS.filter((s) => s.id !== 'facts' || pet.facts?.length).map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className={cx('section-nav__link', activeSection === s.id && 'is-active')}
                aria-current={activeSection === s.id ? 'location' : undefined}
              >
                {s.label}
                {s.id === 'gear' && linkedProducts.length > 0 && (
                  <span className="section-nav__count">{linkedProducts.length}</span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Fit for you */}
      {matchInfo && (
        <section id="fit" className="profile-section" aria-labelledby="fit-title">
          <h2 id="fit-title" className="profile-section__title">
            How a {name} fits your life
          </h2>
          <div className="fit-grid">
            <Card>
              <CardTitle>What works</CardTitle>
              <ul className="reason-list">
                {matchInfo.reasonsPositive.map((r, i) => (
                  <li key={i}>
                    <CheckCircle2 size={16} className="icon-brand" aria-hidden />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </Card>
            {(matchInfo.warnings.length > 0 || matchInfo.actionPlanToQualify.length > 0) && (
              <Card>
                <CardTitle>Watch out for</CardTitle>
                <ul className="reason-list">
                  {matchInfo.warnings.map((w, i) => (
                    <li key={i} className="text-warning">
                      <AlertTriangle size={16} className="icon-warning" aria-hidden />
                      <span>{w}</span>
                    </li>
                  ))}
                  {matchInfo.actionPlanToQualify.map((a, i) => (
                    <li key={`a${i}`}>
                      <Lightbulb size={16} className="icon-brand" aria-hidden />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
          {matchInfo.sufferingRiskNote && (
            <Callout tone="danger" title="Welfare risk">
              {matchInfo.sufferingRiskNote}
            </Callout>
          )}
        </section>
      )}

      {/* Breed facts */}
      {pet.facts && pet.facts.length > 0 && (
        <section id="facts" className="profile-section" aria-labelledby="facts-title">
          <h2 id="facts-title" className="profile-section__title">
            {pet.group ? `${pet.group} · ` : ''}Breed facts
          </h2>
          <dl className="facts-grid">
            {pet.facts.map((f) => (
              <div key={f.label} className="facts-grid__item">
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Daily care */}
      <section id="care" className="profile-section" aria-labelledby="care-title">
        <h2 id="care-title" className="profile-section__title">
          Daily care
        </h2>
        <div className="two-col">
          <Card>
            <div className="meta-chips">
              <Tag>{pet.careNeeded.dailyHours}</Tag>
              <Tag>Care: {pet.careNeeded.level}</Tag>
              <Tag>Upkeep: {pet.maintenanceLevel.level}</Tag>
            </div>
            <p className="text-secondary">{pet.careNeeded.summary}</p>
            <CardTitle as="h3">A typical day</CardTitle>
            <ol className="routine-list">
              {pet.careNeeded.dailyRoutine.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </Card>
          <Card>
            <CardTitle as="h3">Upkeep &amp; space</CardTitle>
            <dl className="detail-list">
              <div><dt>Grooming</dt><dd>{pet.maintenanceLevel.grooming}</dd></div>
              <div><dt>Shedding</dt><dd>{pet.maintenanceLevel.shedding}</dd></div>
              <div><dt>Space</dt><dd>{pet.maintenanceLevel.spaceNeeded}</dd></div>
              <div><dt>Climate</dt><dd>{pet.maintenanceLevel.climateNotes}</dd></div>
            </dl>
          </Card>
        </div>
      </section>

      {/* Costs */}
      <section id="costs" className="profile-section" aria-labelledby="costs-title">
        <h2 id="costs-title" className="profile-section__title">
          What it really costs
        </h2>
        <div className="cost-layout">
          <div className="cost-summary">
            <div className="cost-summary__item">
              <span>Every month</span>
              <strong>{monthlyRange}</strong>
            </div>
            <div className="cost-summary__item">
              <span>Day-1 setup</span>
              <strong>{fmt(mm.setupInr, mm.setupUsd)}</strong>
            </div>
            <div className="cost-summary__item cost-summary__item--total">
              <span>Estimated first year</span>
              <strong>{fmt(yearOne.inr, yearOne.usd)}</strong>
            </div>
          </div>
          <Card>
            <CardTitle as="h3">Monthly breakdown</CardTitle>
            <div>
              {mm.breakdown.map((row, i) => (
                <div className="cost-row" key={i}>
                  <span>{row.label}</span>
                  <strong>{fmt(row.inr, row.usd)}</strong>
                </div>
              ))}
              <div className="cost-row">
                <span>First-year medical</span>
                <strong>{fmt(mm.firstYearMedicalInr, mm.firstYearMedicalUsd)}</strong>
              </div>
            </div>
            <Callout tone="warning" title="Emergency buffer">
              Keep {fmt(mm.emergencyBufferInr, mm.emergencyBufferUsd)} aside for unexpected vet care.
            </Callout>
          </Card>
        </div>
      </section>

      {/* Health */}
      <section id="health" className="profile-section" aria-labelledby="health-title">
        <h2 id="health-title" className="profile-section__title">
          Vaccines &amp; vet care
        </h2>
        <Card>
          <ol className="timeline">
            {pet.vaccinations.schedule.map((v, i) => (
              <li key={i} className="timeline__item">
                <span className="timeline__when">{v.timing}</span>
                <span className="timeline__what">{v.vaccine}</span>
                <span className="timeline__why">{v.purpose}</span>
              </li>
            ))}
          </ol>
          <dl className="detail-list">
            <div><dt>Deworming</dt><dd>{pet.vaccinations.dewormingNote}</dd></div>
            <div><dt>Vet checkups</dt><dd>{pet.vaccinations.vetFrequency}</dd></div>
          </dl>
        </Card>
      </section>

      {/* Realities */}
      <section id="realities" className="profile-section" aria-labelledby="realities-title">
        <h2 id="realities-title" className="profile-section__title">
          Best case vs worst case
        </h2>
        <div className="two-col">
          <Card tone="success">
            <CardTitle as="h3">When it goes well</CardTitle>
            <ul className="reason-list">
              {pet.bestCaseScenarios.map((item, i) => (
                <li key={i}>
                  <CheckCircle2 size={16} className="icon-brand" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card tone="danger">
            <CardTitle as="h3">When it doesn’t</CardTitle>
            <ul className="reason-list">
              {pet.worstCaseScenarios.map((item, i) => (
                <li key={i}>
                  <AlertOctagon size={16} className="icon-danger" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      <PetKitSection pet={pet} name={name} currency={currency} amazonTag={amazonTag} />

      {/* Gear */}
      <section id="gear" className="profile-section" aria-labelledby="gear-title">
        <div className="profile-section__head">
          <div>
            <h2 id="gear-title" className="profile-section__title">
              Featured gear for a {name}
            </h2>
            <p className="text-secondary">Each link shows the exact store before you leave.</p>
          </div>
          <ButtonLink to={ROUTES.gearFor(pet.category)} variant="outline" size="sm">
            All {pet.category} gear <ArrowRight size={14} aria-hidden />
          </ButtonLink>
        </div>

        {linkedProducts.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag size={20} aria-hidden />}
            title="No linked gear yet"
            description={`Browse the full ${pet.category.toLowerCase()} catalogue instead.`}
          />
        ) : (
          <ul className="prod-grid">
            {linkedProducts.map((prod) => (
              <li key={prod.id}>
                <ProductCard
                  product={prod}
                  currency={currency}
                  detailed
                  inKit={kitIds.includes(prod.id)}
                  onToggleKit={onToggleKit}
                  owned={ownedIds.includes(prod.id)}
                  onToggleOwned={onToggleOwned}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      {similar.length > 0 && (
        <section className="profile-section" aria-labelledby="similar-title">
          <div className="profile-section__head">
            <h2 id="similar-title" className="profile-section__title">
              Other {pet.category === 'Small Pet' ? 'small pets' : `${pet.category.toLowerCase()}s`} to consider
            </h2>
          </div>
          <PetCarousel pets={similar} currency={currency} label={`Similar ${pet.category} profiles`} scores={scores} />
        </section>
      )}
    </article>
  );
}
