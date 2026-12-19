import { Link } from 'react-router';
import {
  AlertOctagon,
  Bird,
  Cat,
  Check,
  CheckCircle2,
  Dog,
  Fish,
  HeartPulse,
  MessageCircle,
  Rabbit,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Syringe,
  Tractor,
  Bug,
  Turtle,
  Wallet,
} from 'lucide-react';
import { FitScoreRing } from '../components/PetArtwork';
import { PetCarousel } from '../components/PetCarousel';
import { Avatar, ButtonLink, cx, Reveal } from '../components/ui';
import { ANIMAL_ARCHETYPES, PERSONALITY_QUESTIONS, QUIZ_LENGTH } from '../data/personalities';
import { PET_PROFILES } from '../data/pets';
import { ROUTES } from '../routes';
import { AffiliateProduct, CommunityPost, Currency, PetProfile } from '../types';
import { formatMoney } from '../utils/format';
import { shortName, yearOneCost } from '../utils/pet';
import { usePageTitle } from '../utils/usePageTitle';

const byId = (id: string) => PET_PROFILES.find((p) => p.id === id);
const pick = (ids: string[]) => ids.map(byId).filter((p): p is PetProfile => Boolean(p));

const FEATURED_IDS = [
  'indie-dog',
  'indie-cat',
  'golden-retriever',
  'persian-cat',
  'budgie-cockatiel',
  'house-rabbit',
  'leopard-gecko',
  'beagle',
  'syrian-hamster',
  'planted-betta-aquascape',
];

const SPECIES_STRIP = [
  { icon: Dog, label: 'Dogs' },
  { icon: Cat, label: 'Cats' },
  { icon: Bird, label: 'Birds' },
  { icon: Rabbit, label: 'Small pets' },
  { icon: Fish, label: 'Aquatics' },
  { icon: Turtle, label: 'Exotics' },
  { icon: Tractor, label: 'Farm animals' },
  { icon: Bug, label: 'Insects' },
];

interface HomePageProps {
  currency: Currency;
  posts: CommunityPost[];
  products: AffiliateProduct[];
}

export default function HomePage({ currency, posts, products }: HomePageProps) {
  usePageTitle(
    undefined,
    'Find the pet that truly fits your home, schedule and budget — with honest care costs, vaccines and worst-case realities.'
  );

  const hero = byId('golden-retriever') ?? PET_PROFILES[0];
  const heroLeft = byId('persian-cat') ?? PET_PROFILES[1];
  const heroRight = byId('budgie-cockatiel') ?? PET_PROFILES[2];
  const inlinePet = byId('indie-cat') ?? PET_PROFILES[0];
  const stackPets = pick(['beagle', 'indie-cat', 'leopard-gecko', 'house-rabbit']);
  const featured = pick(FEATURED_IDS);
  const carouselPets = featured.length >= 6 ? featured : PET_PROFILES.slice(0, 10);
  const heroYear = yearOneCost(hero);
  const speciesCount = new Set(PET_PROFILES.map((p) => p.category)).size;
  const latestPosts = posts.slice(0, 3);
  const mustHaves = products.filter((p) => p.starterTier === 'Mandatory Safety & Health').length;
  const vaccineSteps = hero.vaccinations.schedule.slice(0, 3);
  const fmt = (inr: number, usd: number) => formatMoney(inr, usd, currency);

  // Personality Check teaser
  const pcQuestion = PERSONALITY_QUESTIONS.find((q) => q.id === 'energy') ?? PERSONALITY_QUESTIONS[0];
  // Example screen only: the real quiz picks its questions adaptively.
  const pcQuestionNo = 3;
  const pcResult = ANIMAL_ARCHETYPES.find((a) => a.id === 'indie-cat') ?? ANIMAL_ARCHETYPES[0];
  const pcOthers = ANIMAL_ARCHETYPES.filter((a) => a.id !== pcResult.id).slice(0, 6);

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
            you truly <span className="hx__accent">deserve.</span>
          </h1>

          <p className="hx__sub">
            A 30-second check of your home, schedule and budget. Then the full truth about each pet:
            real monthly costs, vaccines, and what can go wrong.
          </p>

          <div className="hx__actions">
            <ButtonLink to={ROUTES.match} size="lg" arrow>
              Find my match
            </ButtonLink>
            <ButtonLink to={ROUTES.pets} variant="ghost" size="lg">
              Browse all pets
            </ButtonLink>
          </div>
        </div>

        <div className="hx__stage">
          {/* Photo trio */}
          <Link to={ROUTES.pet(heroLeft.id)} className="hx-photo hx-photo--left" aria-label={`View ${shortName(heroLeft)}`}>
            <img src={heroLeft.imageUrl} alt="" />
          </Link>
          <Link to={ROUTES.pet(hero.id)} className="hx-photo hx-photo--center" aria-label={`View ${shortName(hero)}`}>
            <img src={hero.imageUrl} alt="" />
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
              <ButtonLink to={ROUTES.match} variant="accent" arrow className="hx-stat__btn">
                Start the quiz
              </ButtonLink>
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

      {/* ================= SPECIES MARQUEE ================= */}
      <section className="marquee" aria-label="Species covered">
        <div className="marquee__track">
          {[0, 1].map((dup) => (
            <ul key={dup} className="marquee__group" aria-hidden={dup === 1}>
              {SPECIES_STRIP.map(({ icon: Icon, label }) => (
                <li key={label}>
                  <Link
                    to={`${ROUTES.pets}?species=${encodeURIComponent(label === 'Small pets' ? 'Small Pet' : label === 'Aquatics' ? 'Aquatic' : label === 'Exotics' ? 'Exotic' : label === 'Farm animals' ? 'Farm' : label.slice(0, -1))}`}
                    className="marquee__item"
                    tabIndex={dup === 1 ? -1 : undefined}
                  >
                    <Icon size={22} aria-hidden /> {label}
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="h-section" aria-labelledby="how-title">
        <Reveal className="h-head">
          <span className="h-eyebrow">How it works</span>
          <h2 id="how-title" className="h-title">
            Three steps to a pet
            <br />
            that fits your <em>life</em>
          </h2>
        </Reveal>

        <ol className="how2">
          <Reveal as="li" className="how2__card how2__card--lilac">
            <span className="how2__num">01</span>
            <h3 className="how2__title">Tell us about your life</h3>
            <p>Home, floor and lift, hours away, daily time and budget.</p>
            <div className="mock mock--chips" aria-hidden>
              <span className="mock-chip is-on">Apartment</span>
              <span className="mock-chip">House</span>
              <span className="mock-chip is-on">4th–10th floor</span>
              <span className="mock-chip">Ground</span>
              <span className="mock-chip is-on">Hybrid work</span>
            </div>
          </Reveal>

          <Reveal as="li" delay={100} className="how2__card how2__card--sky">
            <span className="how2__num">02</span>
            <h3 className="how2__title">See honest matches</h3>
            <p>Every pet gets a fit score, plus warnings when it would struggle.</p>
            <div className="mock mock--list" aria-hidden>
              {pick(['indie-cat', 'beagle', 'golden-retriever']).map((p, i) => (
                <div key={p.id} className="mock-row">
                  <img src={p.imageUrl} alt="" />
                  <span>{shortName(p)}</span>
                  <span className={`mock-score mock-score--${i === 0 ? 'good' : i === 1 ? 'mid' : 'low'}`}>
                    {[94, 71, 38][i]}%
                  </span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal as="li" delay={200} className="how2__card how2__card--mint">
            <span className="how2__num">03</span>
            <h3 className="how2__title">Prepare properly</h3>
            <p>Vaccines, year-one costs and a starter kit with clear store links.</p>
            <div className="mock mock--check" aria-hidden>
              {['Balcony safety net', 'Core vaccines booked', 'Emergency vet fund'].map((t) => (
                <div key={t} className="mock-check">
                  <span className="mock-check__box">
                    <Check size={12} />
                  </span>
                  {t}
                </div>
              ))}
            </div>
          </Reveal>
        </ol>
      </section>

      {/* ================= PERSONALITY CHECK ================= */}
      <section className="h-section" aria-labelledby="pc-title">
        <Reveal className="h-head h-head--split">
          <div>
            <span className="h-eyebrow">Personality Check</span>
            <h2 id="pc-title" className="h-title">
              Which animal
              <br />
              are <em>you?</em>
            </h2>
          </div>
          <p className="h-lead">
            {QUIZ_LENGTH} quick questions that adapt to your answers, about a minute. Find the animal that matches
            how you really live, then share your Story card.
          </p>
        </Reveal>

        <div className="pc">
          <Reveal className="pc-quiz" aria-hidden="true">
            <div className="pc-quiz__top">
              <span>
                Question {pcQuestionNo} of {QUIZ_LENGTH}
              </span>
              <span className="pc-quiz__bar">
                <span style={{ width: `${Math.round((pcQuestionNo / QUIZ_LENGTH) * 100)}%` }} />
              </span>
            </div>
            <p className="pc-quiz__q">{pcQuestion.prompt}</p>
            <div className="pc-quiz__opts">
              {pcQuestion.options.slice(0, 4).map((o, i) => {
                const Icon = o.icon;
                return (
                  <span key={o.id} className={cx('pc-opt', i === 2 && 'is-on')}>
                    <span className="pc-opt__icon">
                      <Icon size={18} />
                    </span>
                    {o.label}
                  </span>
                );
              })}
            </div>
          </Reveal>

          <Reveal delay={120} className="pc-result">
            <div className="pc-result__media">
              <img src={pcResult.imageUrl} alt="" />
              <span className="pc-result__pct">92% match</span>
            </div>
            <div className="pc-result__body">
              <span className="pc-result__kicker">Example result</span>
              <strong className="pc-result__name">{pcResult.animalName}</strong>
              <span className="pc-result__title">{pcResult.archetypeTitle}</span>
              <p className="pc-result__line">{pcResult.oneLiner}</p>

              <div className="pc-result__foot">
                <span className="avatar-stack pc-result__stack" aria-hidden>
                  {pcOthers.map((a) => (
                    <img key={a.id} src={a.imageUrl} alt="" />
                  ))}
                </span>
                <span className="pc-result__more">+{ANIMAL_ARCHETYPES.length - 1} other animals</span>
              </div>

              <ButtonLink to={ROUTES.personality} size="lg" arrow className="pc-result__btn">
                Take the Personality Check
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================= BENTO ================= */}
      <section className="h-section" aria-labelledby="bento-title">
        <Reveal className="h-head h-head--split">
          <div>
            <span className="h-eyebrow">Every profile includes</span>
            <h2 id="bento-title" className="h-title">
              Everything to know
              <br />
              before you <em>adopt</em>
            </h2>
          </div>
          <p className="h-lead">
            No fluff and no cute-only photos. Each of the {PET_PROFILES.length} profiles covers the parts
            that decide whether a pet thrives with you.
          </p>
        </Reveal>

        <div className="bento2">
          <Reveal className="b2 b2--photo">
            <Link to={ROUTES.pet(hero.id)} className="b2__link">
              <img src={hero.imageUrl} alt="" className="b2__bg" />
              <div className="b2__glass">
                <span className="b2__kicker">Featured profile</span>
                <strong className="b2__big">{shortName(hero)}</strong>
                <span className="b2__meta">
                  {hero.careNeeded.level} care · {hero.careNeeded.dailyHours}
                </span>
              </div>
            </Link>
          </Reveal>

          <Reveal delay={80} className="b2 b2--cost">
            <span className="b2__icon">
              <Wallet size={20} aria-hidden />
            </span>
            <span className="b2__kicker">Real costs</span>
            <strong className="b2__num">{fmt(heroYear.inr, heroYear.usd)}</strong>
            <span className="b2__meta">First year for a {shortName(hero)}, all in</span>
            <div className="b2__bars" aria-hidden>
              {hero.monthlyMaintenance.breakdown.slice(0, 4).map((row, i) => (
                <span key={row.label} style={{ height: `${40 + ((i * 23) % 55)}%` }} />
              ))}
            </div>
          </Reveal>

          <Reveal delay={160} className="b2 b2--vax">
            <span className="b2__icon">
              <Syringe size={20} aria-hidden />
            </span>
            <span className="b2__kicker">Vaccine timeline</span>
            <ol className="b2__timeline">
              {vaccineSteps.map((v, i) => (
                <li key={i}>
                  <strong>{v.timing}</strong>
                  <span>{v.vaccine}</span>
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal delay={80} className="b2 b2--risk">
            <span className="b2__icon">
              <AlertOctagon size={20} aria-hidden />
            </span>
            <span className="b2__kicker">Worst-case realities</span>
            <p className="b2__quote">“{hero.worstCaseScenarios[0]}”</p>
          </Reveal>

          <Reveal delay={160} className="b2 b2--gear">
            <Link to={ROUTES.gear} className="b2__link b2__link--pad">
              <span className="b2__icon">
                <ShoppingBag size={20} aria-hidden />
              </span>
              <span className="b2__kicker">Starter gear</span>
              <strong className="b2__num">{mustHaves}</strong>
              <span className="b2__meta">safety must-haves, with the store shown before you click</span>
            </Link>
          </Reveal>

          <Reveal delay={240} className="b2 b2--community">
            <Link to={ROUTES.community} className="b2__link b2__link--pad">
              <span className="b2__icon">
                <MessageCircle size={20} aria-hidden />
              </span>
              <span className="b2__kicker">City communities</span>
              <span className="avatar-row" aria-hidden>
                {latestPosts.map((p) => (
                  <Avatar key={p.id} name={p.authorName} size="md" />
                ))}
              </span>
              <span className="b2__meta">Walk groups, vet picks and real stories from pet parents near you</span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ================= CAROUSEL ================= */}
      <section className="h-section" aria-labelledby="meet-title">
        <Reveal className="h-head h-head--split">
          <div>
            <span className="h-eyebrow">Popular profiles</span>
            <h2 id="meet-title" className="h-title">
              Meet the <em>pets</em>
            </h2>
          </div>
          <ButtonLink to={ROUTES.pets} variant="outline" arrow>
            See all {PET_PROFILES.length}
          </ButtonLink>
        </Reveal>
        <PetCarousel pets={carouselPets} currency={currency} label="Popular pets" />
      </section>

      {/* ================= DARK TRUTH SECTION ================= */}
      <Reveal as="section" className="deep" aria-labelledby="truth-title">
        <div className="deep__copy">
          <span className="h-eyebrow h-eyebrow--light">Truth, not hype</span>
          <h2 id="truth-title" className="deep__title">
            Cute is easy.
            <br />
            <em>Commitment</em> is the hard part.
          </h2>
          <p>
            Every profile shows the best case and the worst case side by side, so you decide with your eyes
            open and no pet ends up rehomed.
          </p>
          <ButtonLink to={ROUTES.pet(hero.id)} variant="accent" size="lg" arrow>
            Read a full profile
          </ButtonLink>
        </div>

        <div className="deep__cards">
          <div className="deep-card deep-card--good">
            <span className="deep-card__label">
              <HeartPulse size={16} aria-hidden /> When it goes well
            </span>
            <ul>
              {hero.bestCaseScenarios.slice(0, 2).map((t, i) => (
                <li key={i}>
                  <CheckCircle2 size={16} aria-hidden /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="deep-card deep-card--bad">
            <span className="deep-card__label">
              <AlertOctagon size={16} aria-hidden /> When it doesn’t
            </span>
            <ul>
              {hero.worstCaseScenarios.slice(0, 2).map((t, i) => (
                <li key={i}>
                  <AlertOctagon size={16} aria-hidden /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>

      {/* ================= COMMUNITY QUOTES ================= */}
      <section className="h-section" aria-labelledby="voices-title">
        <Reveal className="h-head h-head--split">
          <div>
            <span className="h-eyebrow">From the community</span>
            <h2 id="voices-title" className="h-title">
              Real questions from
              <br />
              real pet <em>parents</em>
            </h2>
          </div>
          <ButtonLink to={ROUTES.community} variant="outline" arrow>
            Join the conversation
          </ButtonLink>
        </Reveal>
        <ul className="voices">
          {latestPosts.map((post, i) => (
            <Reveal as="li" key={post.id} delay={i * 90} className="voice">
              <span className="voice__topic">{post.topic}</span>
              <p className="voice__title">{post.title}</p>
              <div className="voice__author">
                <Avatar name={post.authorName} size="md" />
                <span>
                  <strong>{post.authorName}</strong>
                  <small>
                    {post.city} · {post.replies.length} {post.replies.length === 1 ? 'reply' : 'replies'}
                  </small>
                </span>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* ================= FINAL CTA ================= */}
      <Reveal as="section" className="cta2" aria-labelledby="cta2-title">
        <div className="cta2__copy">
          <h2 id="cta2-title" className="cta2__title">
            Ready to meet a pet
            <br />
            that fits your <em>life?</em>
          </h2>
          <p>Nine quick questions. Honest results. No sign-up needed.</p>
          <ButtonLink to={ROUTES.match} size="lg" arrow className="cta2__btn">
            Start the quiz
          </ButtonLink>
        </div>
        <div className="cta2__media" aria-hidden>
          <img src={hero.imageUrl} alt="" />
          <div className="hx-float hx-float--static">
            <span className="hx-float__icon">
              <HeartPulse size={16} />
            </span>
            <span>
              <small>{shortName(hero)} · daily care</small>
              <strong>{hero.careNeeded.dailyHours}</strong>
            </span>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
