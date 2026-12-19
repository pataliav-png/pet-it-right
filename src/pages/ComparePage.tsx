import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, Award, Plus, X } from 'lucide-react';
import { FitScoreRing } from '../components/PetArtwork';
import { Button, ButtonLink, Chip, SectionHeader } from '../components/ui';
import { EDITORIAL_GUIDES } from '../data/guides';
import { PET_PROFILES } from '../data/pets';
import { ROUTES } from '../routes';
import { Currency, PetMatchResult, PetProfile } from '../types';
import { formatMoney, formatMoneyRange } from '../utils/format';
import { careRank, shortName, speciesClass, SPECIES, yearOneCost } from '../utils/pet';
import { usePageTitle } from '../utils/usePageTitle';

const MAX = 4;
const DEFAULT_IDS = ['indie-dog', 'indie-cat', 'budgie-cockatiel'];

const PRESETS: Array<{ label: string; ids: string[] }> = [
  { label: 'Apartment cats vs small dog', ids: ['indie-cat', 'fluffy-indoor-cat', 'companion-small-dog'] },
  { label: 'Family dogs', ids: ['golden-retriever', 'labrador-retriever', 'beagle'] },
  { label: 'Exotic pets', ids: ['leopard-gecko', 'pygmy-hedgehog', 'sugar-glider', 'hermanns-tortoise'] },
  { label: 'Desk-sized pets', ids: ['planted-betta-aquascape', 'syrian-hamster', 'leopard-gecko', 'budgerigar'] },
];

interface Row {
  label: string;
  render: (pet: PetProfile) => React.ReactNode;
  /** Lower-is-better or higher-is-better numeric value used to mark the best column. */
  best?: { value: (pet: PetProfile) => number; prefer: 'low' | 'high' };
}

interface ComparePageProps {
  currency: Currency;
  /** Present only once the visitor has taken the quiz. */
  matchResults?: PetMatchResult[];
}

export default function ComparePage({ currency, matchResults }: ComparePageProps) {
  const [params, setParams] = useSearchParams();
  const fmt = (inr: number, usd: number) => formatMoney(inr, usd, currency);

  const pets = useMemo(() => {
    const raw = params.get('pets');
    const ids = raw ? raw.split(',') : matchResults ? matchResults.slice(0, 3).map((m) => m.pet.id) : DEFAULT_IDS;
    const unique = [...new Set(ids)];
    return unique
      .map((id) => PET_PROFILES.find((p) => p.id === id))
      .filter((p): p is PetProfile => Boolean(p))
      .slice(0, MAX);
  }, [params, matchResults]);

  usePageTitle(
    pets.length ? `Compare ${pets.map(shortName).join(' vs ')}` : 'Compare pets',
    'Compare monthly cost, daily time, care level and risks for up to four pets side by side.'
  );

  const setIds = (ids: string[]) => setParams({ pets: ids.join(',') }, { replace: true });
  const ids = pets.map((p) => p.id);
  const replaceAt = (i: number, id: string) => setIds(ids.map((x, j) => (j === i ? id : x)));
  const removeAt = (i: number) => setIds(ids.filter((_, j) => j !== i));
  const add = (id: string) => setIds([...ids, id]);

  const scoreOf = (pet: PetProfile) => matchResults?.find((m) => m.pet.id === pet.id);

  const groups: Array<{ title: string; rows: Row[] }> = [
    {
      title: 'Cost',
      rows: [
        {
          label: 'Monthly',
          render: (p) => {
            const m = p.monthlyMaintenance;
            return formatMoneyRange(m.inrMin, m.inrMax, m.usdMin, m.usdMax, currency);
          },
          best: { value: (p) => p.monthlyMaintenance.inrMin, prefer: 'low' },
        },
        {
          label: 'Day-1 setup',
          render: (p) => fmt(p.monthlyMaintenance.setupInr, p.monthlyMaintenance.setupUsd),
          best: { value: (p) => p.monthlyMaintenance.setupInr, prefer: 'low' },
        },
        {
          label: 'First year total',
          render: (p) => {
            const y = yearOneCost(p);
            return <strong>{fmt(y.inr, y.usd)}</strong>;
          },
          best: { value: (p) => yearOneCost(p).inr, prefer: 'low' },
        },
        {
          label: 'Emergency buffer',
          render: (p) => fmt(p.monthlyMaintenance.emergencyBufferInr, p.monthlyMaintenance.emergencyBufferUsd),
        },
      ],
    },
    {
      title: 'Time & care',
      rows: [
        { label: 'Daily time', render: (p) => p.careNeeded.dailyHours },
        {
          label: 'Care level',
          render: (p) => p.careNeeded.level,
          best: { value: careRank, prefer: 'low' },
        },
        {
          label: 'Max hours alone',
          render: (p) => `${p.matchingProfile.maxHoursAlone} hrs / day`,
          best: { value: (p) => p.matchingProfile.maxHoursAlone, prefer: 'high' },
        },
        { label: 'Grooming & shedding', render: (p) => `${p.maintenanceLevel.level} · ${p.maintenanceLevel.shedding}` },
      ],
    },
    {
      title: 'Personality',
      rows: [
        {
          label: 'Caring',
          render: (p) => <ScoreCell score={p.caringLevel.score} label={p.caringLevel.label} />,
          best: { value: (p) => p.caringLevel.score, prefer: 'high' },
        },
        {
          label: 'Attention span',
          render: (p) => <ScoreCell score={p.attentionSpan.score} label={p.attentionSpan.label} />,
        },
        {
          label: 'Adorable factor',
          render: (p) => <ScoreCell score={p.adorableFactor.score} label={p.adorableFactor.label} />,
          best: { value: (p) => p.adorableFactor.score, prefer: 'high' },
        },
      ],
    },
    {
      title: 'Home & risks',
      rows: [
        { label: 'Ideal home', render: (p) => p.idealHome },
        { label: 'Vet visits', render: (p) => p.vaccinations.vetFrequency },
        { label: 'Best case', render: (p) => <span className="text-success">{p.bestCaseScenarios[0]}</span> },
        { label: 'Biggest risk', render: (p) => <span className="text-danger">{p.worstCaseScenarios[0]}</span> },
      ],
    },
  ];

  const bestIndexes = (row: Row) => {
    if (!row.best || pets.length < 2) return new Set<number>();
    const values = pets.map(row.best.value);
    const target = row.best.prefer === 'low' ? Math.min(...values) : Math.max(...values);
    // No winner when every pet ties.
    if (values.every((v) => v === target)) return new Set<number>();
    return new Set(values.flatMap((v, i) => (v === target ? [i] : [])));
  };

  const addOptions = PET_PROFILES.filter((p) => !ids.includes(p.id));
  const cols = pets.length + (pets.length < MAX ? 1 : 0);

  return (
    <div className="page fade-in compare-page">
      <SectionHeader
        as="h1"
        eyebrow="Compare"
        title="Compare pets side by side"
        description="Pick up to four pets. The best value in each row is marked, so trade-offs are easy to spot."
      />

      <div className="compare-presets" role="group" aria-label="Quick comparisons">
        <span className="compare-presets__label">Try:</span>
        {matchResults && (
          <Chip size="sm" onClick={() => setIds(matchResults.slice(0, 3).map((m) => m.pet.id))}>
            My top 3 matches
          </Chip>
        )}
        {PRESETS.map((preset) => (
          <Chip key={preset.label} size="sm" onClick={() => setIds(preset.ids)}>
            {preset.label}
          </Chip>
        ))}
      </div>

      <div className="compare-scroll" tabIndex={0} role="region" aria-label="Comparison table">
        <table className="cmp" style={{ ['--cols' as string]: cols }}>
          <caption className="sr-only">Comparison of {pets.map(shortName).join(', ')}</caption>
          <thead>
            <tr>
              <td className="cmp__corner" />
              {pets.map((pet, i) => (
                <th key={pet.id} scope="col" className={`cmp__head species ${speciesClass(pet.category)}`}>
                  <div className="cmp-pet">
                    <Link to={ROUTES.pet(pet.id)} className="cmp-pet__media" tabIndex={-1} aria-hidden>
                      <img src={pet.imageUrl} alt="" loading="lazy" />
                      <span className="species-tag species-tag--overlay">{pet.category}</span>
                    </Link>
                    {pets.length > 2 && (
                      <button
                        type="button"
                        className="cmp-pet__remove"
                        aria-label={`Remove ${shortName(pet)}`}
                        onClick={() => removeAt(i)}
                      >
                        <X size={14} aria-hidden />
                      </button>
                    )}
                    <Link to={ROUTES.pet(pet.id)} className="cmp-pet__name">
                      {shortName(pet)}
                    </Link>
                    <PetSelect
                      label={`Swap ${shortName(pet)} for another pet`}
                      value={pet.id}
                      options={PET_PROFILES.filter((p) => p.id === pet.id || !ids.includes(p.id))}
                      onChange={(id) => replaceAt(i, id)}
                    />
                  </div>
                </th>
              ))}
              {pets.length < MAX && (
                <th scope="col" className="cmp__head cmp__head--add">
                  <div className="cmp-add">
                    <span className="cmp-add__icon" aria-hidden>
                      <Plus size={20} />
                    </span>
                    <span className="cmp-add__label">Add a pet</span>
                    <PetSelect label="Add a pet to compare" value="" options={addOptions} onChange={add} placeholder="Choose…" />
                  </div>
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            <tr className="cmp__group">
              <th scope="colgroup" colSpan={cols + 1}>
                Fit for you
              </th>
            </tr>
            <tr>
              <th scope="row">Fit score</th>
              {pets.map((pet) => {
                const m = scoreOf(pet);
                return (
                  <td key={pet.id}>
                    {m ? (
                      <div className="cmp-fit">
                        <FitScoreRing score={m.score} size={48} />
                        <span>{m.verdict}</span>
                      </div>
                    ) : (
                      <Link to={ROUTES.match} className="cmp-fit__cta">
                        Take the quiz
                      </Link>
                    )}
                  </td>
                );
              })}
              {pets.length < MAX && <td />}
            </tr>
          </tbody>

          {groups.map((group) => (
            <tbody key={group.title}>
              <tr className="cmp__group">
                <th scope="colgroup" colSpan={cols + 1}>
                  {group.title}
                </th>
              </tr>
              {group.rows.map((row) => {
                const winners = bestIndexes(row);
                return (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {pets.map((pet, i) => (
                      <td key={pet.id} className={winners.has(i) ? 'is-best' : undefined}>
                        {row.render(pet)}
                        {winners.has(i) && (
                          <span className="cmp__best">
                            <Award size={12} aria-hidden /> Best
                          </span>
                        )}
                      </td>
                    ))}
                    {pets.length < MAX && <td />}
                  </tr>
                );
              })}
            </tbody>
          ))}

          <tfoot>
            <tr>
              <td />
              {pets.map((pet) => (
                <td key={pet.id}>
                  <ButtonLink to={ROUTES.pet(pet.id)} variant="outline" size="sm" block>
                    Full profile <ArrowRight size={14} aria-hidden />
                  </ButtonLink>
                </td>
              ))}
              {pets.length < MAX && <td />}
            </tr>
          </tfoot>
        </table>
      </div>

      <section className="guides" aria-labelledby="guides-title">
        <SectionHeader id="guides-title" as="h2" size="md" eyebrow="Before you adopt" title="Must-read guides" />
        <ul className="guide-grid">
          {EDITORIAL_GUIDES.map((guide) => {
            const pet = PET_PROFILES.find((p) => p.id === guide.relatedPetId);
            return (
              <li key={guide.id} className="guide-card">
                <span className="guide-card__meta">
                  {guide.tag} · {guide.readTime}
                </span>
                <h3 className="guide-card__title">{guide.title}</h3>
                <p className="guide-card__hook">{guide.hook}</p>
                <ul className="guide-card__points">
                  {guide.keyTakeaways.slice(0, 2).map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
                <div className="guide-card__actions">
                  {pet && (
                    <ButtonLink to={ROUTES.pet(pet.id)} variant="outline" size="sm">
                      {shortName(pet)} profile
                    </ButtonLink>
                  )}
                  {pet && (
                    <ButtonLink to={ROUTES.gearFor(pet.category)} variant="ghost" size="sm">
                      Safe gear <ArrowRight size={14} aria-hidden />
                    </ButtonLink>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {pets.length < 2 && (
        <Button variant="outline" onClick={() => setIds(DEFAULT_IDS)}>
          Reset comparison
        </Button>
      )}
    </div>
  );
}

function ScoreCell({ score, label }: { score: number; label: string }) {
  return (
    <div className="cmp-score">
      <div className="cmp-score__top">
        <strong>{score}/10</strong>
      </div>
      <div className="cmp-score__bar" aria-hidden>
        <span style={{ width: `${score * 10}%` }} />
      </div>
      <span className="cmp-score__label">{label}</span>
    </div>
  );
}

function PetSelect({
  label,
  value,
  options,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  options: PetProfile[];
  onChange: (id: string) => void;
  placeholder?: string;
}) {
  return (
    <select
      className="form-select cmp-select"
      aria-label={label}
      value={value}
      onChange={(e) => e.target.value && onChange(e.target.value)}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {SPECIES.map((cat) => {
        const inCat = options.filter((p) => p.category === cat);
        if (inCat.length === 0) return null;
        return (
          <optgroup key={cat} label={cat}>
            {inCat.map((p) => (
              <option key={p.id} value={p.id}>
                {shortName(p)}
              </option>
            ))}
          </optgroup>
        );
      })}
    </select>
  );
}
