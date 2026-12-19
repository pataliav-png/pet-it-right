import { Link } from 'react-router';
import { FOOTER_NAV, ROUTES } from '../../routes';
import { Currency } from '../../types';
import { PetItRightLogo } from '../PetItRightLogo';
import { CurrencyToggle } from '../ui';

interface SiteFooterProps {
  currency: Currency;
  onCurrencyChange: (c: Currency) => void;
}

export function SiteFooter({ currency, onCurrencyChange }: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <PetItRightLogo variant="footer" />
            <p className="footer-tagline">
              Ethical pet lifestyle matching, complete care reality, city dog communities, and verified
              starter gear.
            </p>
            <div className="footer-currency">
              <span>Show prices in</span>
              <CurrencyToggle value={currency} onChange={onCurrencyChange} labelled />
            </div>
          </div>

          {FOOTER_NAV.map((group) => (
            <nav key={group.title} className="footer-nav" aria-label={group.title}>
              <strong className="footer-nav__title">{group.title}</strong>
              <ul className="footer-nav__list">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="footer-link">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Pet It Right</span>
          <span>Costs are estimates. Always confirm care plans with a licensed vet.</span>
        </div>
        <p className="footer-credits">
          Pet and gear photos come from Wikimedia Commons under free licences.{' '}
          <Link to={ROUTES.credits}>See photo credits</Link>.
        </p>

        <div className="footer-wordmark" aria-hidden="true">
          <PetItRightLogo variant="display" />
        </div>
      </div>
    </footer>
  );
}
