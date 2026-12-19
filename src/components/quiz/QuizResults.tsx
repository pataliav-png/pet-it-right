import { useState } from 'react';
import { Link } from 'react-router';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  HeartHandshake,
  RotateCcw,
  Scale,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { ROUTES } from '../../routes';
import { Currency, PetMatchResult } from '../../types';
import { formatMoneyRange } from '../../utils/format';
import { shortName, speciesClass } from '../../utils/pet';
import { FitScoreRing } from '../PetArtwork';
import { Button, ButtonLink, Callout, Stat, cx } from '../ui';

interface QuizResultsProps {
  results: PetMatchResult[];
  currency: Currency;
  userName?: string;
  onRetake: () => void;
  onCompare: (petIds: string[]) => void;
}

const isGoodFit = (r: PetMatchResult) =>
  r.verdict === 'Ideal Deserve Match' || r.verdict === 'Good Fit With Care';

export function QuizResults({ results, currency, userName, onRetake, onCompare }: QuizResultsProps) {
  const [showCaution, setShowCaution] = useState(false);
  const good = results.filter(isGoodFit);
  const caution = results.filter((r) => !isGoodFit(r));
  const top = good[0];
  const rest = good.slice(1, 9);
  // Many pets share generic reasons ("your home has space"); show each pet's most distinctive one.
  const reasonFreq = new Map<string, number>();
  good.forEach((r) => r.reasonsPositive.forEach((x) => reasonFreq.set(x, (reasonFreq.get(x) ?? 0) + 1)));
  const distinctiveReason = (r: PetMatchResult) =>
    [...r.reasonsPositive].sort((a, b) => (reasonFreq.get(a) ?? 0) - (reasonFreq.get(b) ?? 0))[0];
  const monthly = (r: PetMatchResult) => {
    const m = r.pet.monthlyMaintenance;
    return `${formatMoneyRange(m.inrMin, m.inrMax, m.usdMin, m.usdMax, currency)}/mo`;
  };

  return (
    <div className="results fade-in">
      <div className="results__head">
        <div>
          <span className="section-header__eyebrow">Your results</span>
          <h1 className="results__title">
            {good.length > 0
              ? `${userName ? `${userName}, ` : ''}${good.length} ${good.length === 1 ? 'pet fits' : 'pets fit'} your life well`
              : 'An honest pause might be best right now'}
          </h1>
          <p className="results__sub">
            Based on your home, time and budget. Open any pet for costs, vaccines and worst-case realities.
          </p>
        </div>
        <div className="results__actions">
          <Button variant="outline" onClick={onRetake}>
            <RotateCcw size={15} aria-hidden /> Retake quiz
          </Button>
          {good.length > 1 && (
            <Button variant="outline" onClick={() => onCompare(good.slice(0, 3).map((r) => r.pet.id))}>
              <Scale size={15} aria-hidden /> Compare top 3
            </Button>
          )}
        </div>
      </div>

      {!top && (
        <Callout tone="warning" title="Consider fostering first" className="results__pause">
          With your current schedule or home setup, a full-time pet risks stress for both of you. A
          weekend foster with a local shelter is a great way to test the fit. See the adjustments below.
        </Callout>
      )}

      {top && (
        <article className={cx('top-match', 'species', speciesClass(top.pet.category))}>
          <Link to={ROUTES.pet(top.pet.id)} className="top-match__media" tabIndex={-1} aria-hidden>
            <img src={top.pet.imageUrl} alt="" />
          </Link>
          <div className="top-match__body">
            <span className="top-match__badge">
              <Sparkles size={14} aria-hidden /> Your best match
            </span>
            <div className="top-match__title-row">
              <div>
                <h2 className="top-match__name">{shortName(top.pet)}</h2>
                <p className="top-match__tagline">{top.pet.tagline}</p>
              </div>
              <FitScoreRing score={top.score} size={88} label={`${top.score}% fit, ${top.verdict}`} />
            </div>

            <div className="top-match__stats">
              <Stat icon={<Wallet size={14} aria-hidden />} label="Monthly" value={monthly(top)} />
              <Stat icon={<Clock size={14} aria-hidden />} label="Daily time" value={top.pet.careNeeded.dailyHours} />
              <Stat
                icon={<HeartHandshake size={14} aria-hidden />}
                label="Care level"
                value={top.pet.careNeeded.level}
              />
            </div>

            <ul className="reason-list">
              {top.reasonsPositive.slice(0, 3).map((reason, i) => (
                <li key={i}>
                  <CheckCircle2 size={16} className="icon-brand" aria-hidden />
                  <span>{reason}</span>
                </li>
              ))}
              {top.warnings.slice(0, 1).map((warn, i) => (
                <li key={`w${i}`} className="text-warning">
                  <AlertTriangle size={16} className="icon-warning" aria-hidden />
                  <span>{warn}</span>
                </li>
              ))}
            </ul>

            <div className="top-match__actions">
              <ButtonLink to={ROUTES.pet(top.pet.id)} size="lg">
                View full profile <ArrowRight size={16} aria-hidden />
              </ButtonLink>
            </div>
          </div>
        </article>
      )}

      {rest.length > 0 && (
        <section className="results__section" aria-labelledby="also-title">
          <h2 id="also-title" className="results__section-title">
            Also a good fit
          </h2>
          <ul className="match-grid">
            {rest.map((r) => (
              <li key={r.pet.id}>
                <Link to={ROUTES.pet(r.pet.id)} className={cx('match-card', 'species', speciesClass(r.pet.category))}>
                  <div className="match-card__media">
                    <img src={r.pet.imageUrl} alt="" loading="lazy" />
                  </div>
                  <div className="match-card__body">
                    <div className="match-card__head">
                      <div>
                        <h3 className="match-card__name">{shortName(r.pet)}</h3>
                        <span className="match-card__meta">
                          {r.pet.category} · {monthly(r)}
                        </span>
                      </div>
                      <FitScoreRing score={r.score} size={52} />
                    </div>
                    {distinctiveReason(r) && <p className="match-card__reason">{distinctiveReason(r)}</p>}
                    {r.warnings[0] && (
                      <p className="match-card__warn">
                        <AlertTriangle size={14} className="icon-warning" aria-hidden /> {r.warnings[0]}
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {caution.length > 0 && (
        <section className="results__section">
          <button
            type="button"
            className="disclosure"
            aria-expanded={showCaution}
            aria-controls="caution-list"
            onClick={() => setShowCaution((v) => !v)}
          >
            <span>
              <strong>{caution.length} pets aren’t right for you yet</strong>
              <span className="disclosure__hint">See why, and what would need to change</span>
            </span>
            <ChevronDown size={18} aria-hidden className="disclosure__chevron" />
          </button>

          {showCaution && (
            <ul id="caution-list" className="caution-list fade-in">
              {caution.map((r) => (
                <li key={r.pet.id} className="caution-item">
                  <img src={r.pet.imageUrl} alt="" loading="lazy" className="caution-item__img" />
                  <div className="caution-item__body">
                    <div className="caution-item__head">
                      <h3 className="caution-item__name">{shortName(r.pet)}</h3>
                      <span className="score-pill low">{r.score}% fit</span>
                    </div>
                    <p className="caution-item__risk">{r.sufferingRiskNote || r.warnings[0]}</p>
                    {r.actionPlanToQualify[0] && (
                      <p className="caution-item__plan">
                        <strong>To qualify later:</strong> {r.actionPlanToQualify[0]}
                      </p>
                    )}
                  </div>
                  <Link to={ROUTES.pet(r.pet.id)} className="caution-item__link">
                    Details <ArrowRight size={14} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
