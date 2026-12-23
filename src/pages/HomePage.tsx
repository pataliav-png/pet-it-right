import { Link } from 'react-router';
import { ShieldCheck, Sparkles, Wallet } from 'lucide-react';
import { FitScoreRing } from '../components/PetArtwork';
import { HomeFaq } from '../components/HomeFaq';
import { PetCollage } from '../components/PetCollage';
import { ButtonLink } from '../components/ui';
import { PET_PROFILES } from '../data/pets';
import { ROUTES } from '../routes';
import { Currency, PetProfile } from '../types';
import { formatMoney } from '../utils/format';
import { shortName, yearOneCost } from '../utils/pet';
import { usePageTitle } from '../utils/usePageTitle';

const byId = (id: string) => PET_PROFILES.find((p) => p.id === id);
const pick = (ids: string[]) => ids.map(byId).filter((p): p is PetProfile => Boolean(p));

interface HomePageProps {
  currency: Currency;
}

export default function HomePage({ currency }: HomePageProps) {
  usePageTitle(
    undefined,
    'Find the pet that truly fits your home, schedule and budget — with honest care costs, vaccines and worst-case realities.'
  );

  const hero = byId('golden-retriever') ?? PET_PROFILES[0];
  const heroLeft = byId('persian-cat') ?? PET_PROFILES[1];
  const heroRight = byId('budgie-cockatiel') ?? PET_PROFILES[2];
  const inlinePet = byId('beagle') ?? PET_PROFILES[0];
  const stackPets = pick(['beagle', 'indie-cat', 'leopard-gecko', 'house-rabbit']);
  const heroYear = yearOneCost(hero);
  const speciesCount = new Set(PET_PROFILES.map((p) => p.category)).size;
  const fmt = (inr: number, usd: number) => formatMoney(inr, usd, currency);

  return (
    <div className="home2">
      {/* ================= HERO ================= */}
      <section className="hx" aria-labelledby="hx-title">
        <div className="hx__top">
          <span className="hx__eyebrow">
            <Sparkles size={14} aria-hidden /> Honest pet matching · {PET_PROFILES.length} profiles
          </span>

          <h1 id="hx-title" className="hx__title">
            Find the pet
            <span className="hx__inline-img" aria-hidden>
              <img src={inlinePet.imageUrl} alt="" />
            </span>
            <br />
            you truly <span className="hx__accent">Deserve.</span>
          </h1>

          <p className="hx__sub">
            A 30-second check of your home, schedule and budget. Then the full truth about each pet:
            real monthly costs, vaccines, and what can go wrong.
          </p>

          <div className="hx__actions">
            <ButtonLink to={ROUTES.match} size="lg" arrow>
              Find my match
            </ButtonLink>
          </div>
        </div>

        <div className="hx__stage">
          {/* Photo trio */}
          <Link to={ROUTES.pet(heroLeft.id)} className="hx-photo hx-photo--left" aria-label={`View ${shortName(heroLeft)}`}>
            <img src={heroLeft.imageUrl} alt="" />
          </Link>
          <Link to={ROUTES.pets} className="hx-photo hx-photo--center" aria-label="Browse all pets">
            <PetCollage />
          </Link>
          <Link to={ROUTES.pet(heroRight.id)} className="hx-photo hx-photo--right" aria-label={`View ${shortName(heroRight)}`}>
            <img src={heroRight.imageUrl} alt="" />
          </Link>

          {/* Floating cards */}
          <div className="hx-float hx-float--fit" aria-hidden>
            <FitScoreRing score={92} size={52} label="" />
            <span>
              <strong>Ideal match</strong>
              <small>Example fit score</small>
            </span>
          </div>
          <div className="hx-float hx-float--cost" aria-hidden>
            <span className="hx-float__icon">
              <Wallet size={16} />
            </span>
            <span>
              <small>{shortName(hero)} · first year</small>
              <strong>{fmt(heroYear.inr, heroYear.usd)}</strong>
            </span>
          </div>

          {/* Stat blocks */}
          <div className="hx-stats">
            <div className="hx-stat hx-stat--lilac">
              <div className="hx-stat__row">
                <strong className="hx-stat__num">{PET_PROFILES.length}</strong>
                <span className="avatar-stack" aria-hidden>
                  {stackPets.map((p) => (
                    <img key={p.id} src={p.imageUrl} alt="" />
                  ))}
                </span>
              </div>
              <span className="hx-stat__label">
                pet profiles across {speciesCount} species, each with real costs
              </span>
            </div>

            <div className="hx-stat hx-stat--deep">
              <span className="hx-stat__label">Not sure where to start?</span>
              <strong className="hx-stat__cta-title">Get matched in 30 seconds</strong>
              <span className="hx-stat__label">Nine quick questions. No sign-up needed.</span>
            </div>

            <div className="hx-stat hx-stat--mint">
              <div className="hx-stat__row">
                <strong className="hx-stat__num">0</strong>
                <ShieldCheck size={30} aria-hidden className="hx-stat__icon" />
              </div>
              <span className="hx-stat__label">sponsored rankings. Matches are based only on your life.</span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= ABOUT ================= */}
      <section className="h-section about" aria-labelledby="about-title">
        <h2 id="about-title" className="h-title">
          About <em>US</em>
        </h2>
        <p className="about__lead">CUTE is easy. COMMITMENT is hard.</p>
        <p>
          Pet It Right helps you choose a pet that fits your real life, not just one that looks good in photos. We
          show the daily care, the real costs and the hard parts before you decide, so fewer pets end up rehomed.
        </p>
      </section>

      <HomeFaq />
    </div>
  );
}
