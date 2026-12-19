import { IMAGE_CREDITS } from '../data/imageCredits';
import { usePageTitle } from '../utils/usePageTitle';

export default function CreditsPage() {
  usePageTitle('Photo credits', 'Credits and licences for the photos used on Pet It Right.');
  const pets = IMAGE_CREDITS.filter((c) => c.path.startsWith('/images/pets/'));
  const gear = IMAGE_CREDITS.filter((c) => c.path.startsWith('/images/gear/'));

  return (
    <div className="page credits">
      <header className="credits__head">
        <span className="h-eyebrow">Thank you, photographers</span>
        <h1 className="credits__title">Photo credits</h1>
        <p className="credits__lead">
          Every photo on Pet It Right comes from Wikimedia Commons under a free licence. Pet photos are cropped so the
          animal’s face sits in the middle of the frame. Gear photos show the kind of product, not the exact item sold.
        </p>
      </header>
      <CreditList title="Pets" items={pets} />
      <CreditList title="Pet gear" items={gear} />
    </div>
  );
}

function CreditList({ title, items }: { title: string; items: typeof IMAGE_CREDITS }) {
  return (
    <section className="credits__section" aria-labelledby={`credits-${title}`}>
      <h2 id={`credits-${title}`} className="credits__h2">
        {title} <span>{items.length}</span>
      </h2>
      <ul className="credits__grid">
        {items.map((c) => (
          <li key={c.path} className="credit">
            <img className="credit__img" src={c.path} alt="" loading="lazy" decoding="async" />
            <div className="credit__body">
              <strong className="credit__subject">{c.subject}</strong>
              <span className="credit__meta">
                <a href={c.source} target="_blank" rel="noopener noreferrer">
                  {c.title}
                </a>{' '}
                by {c.author}
              </span>
              <span className="credit__license">
                {c.licenseUrl ? (
                  <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer">
                    {c.license}
                  </a>
                ) : (
                  c.license
                )}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
