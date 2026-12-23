import { Link } from 'react-router';
import { PET_PROFILES } from '../data/pets';
import { ROUTES } from '../routes';
import { Currency } from '../types';
import { formatMoneyRange } from '../utils/format';
import { shortName } from '../utils/pet';

const pet = PET_PROFILES.find((p) => p.id === 'beagle') ?? PET_PROFILES[0];

/** The cute photo on one side, what that same pet really asks of you on the other. */
export function HomeAbout({ currency }: { currency: Currency }) {
  const m = pet.monthlyMaintenance;
  const facts = [
    { value: pet.lifespan, label: 'of looking after them' },
    { value: pet.careNeeded.dailyHours, label: 'of care' },
    { value: formatMoneyRange(m.inrMin, m.inrMax, m.usdMin, m.usdMax, currency), label: 'every month' },
  ];

  return (
    <section className="h-section" aria-labelledby="about-title">
      <div className="about__head">
        <h2 id="about-title" className="h-title">
          About <em>us</em>
        </h2>
        <p>
          Pet It Right helps you choose a pet that fits your real life, not just one that looks good in photos. We
          show the daily care, the real costs and the hard parts before you decide, so fewer pets end up rehomed.
        </p>
      </div>

      <div className="about__pair">
        <div className="about__cute">
          <img src={pet.imageUrl} alt={shortName(pet)} loading="lazy" />
          <p className="about__line">CUTE is easy.</p>
        </div>
        <div className="about__real">
          <p className="about__line">
            <span>COMMITMENT</span> is hard.
          </p>
          <dl>
            {facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          <Link to={ROUTES.pet(pet.id)}>See the full {shortName(pet)} profile</Link>
        </div>
      </div>
    </section>
  );
}
