import { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router';
import { ChevronRight, LogOut } from 'lucide-react';
import { MORE_NAV, PRIMARY_NAV } from '../../routes';
import { AuthUser, Currency } from '../../types';
import { Avatar, Button, CurrencyToggle, cx, Drawer } from '../ui';

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  currency: Currency;
  onCurrencyChange: (c: Currency) => void;
  user: AuthUser | null;
  onLogin: () => void;
  onSignup: () => void;
  onSignOut: () => void;
}

export function MobileNav({
  open,
  onClose,
  currency,
  onCurrencyChange,
  user,
  onLogin,
  onSignup,
  onSignOut,
}: MobileNavProps) {
  const { pathname } = useLocation();

  // Close whenever the route changes.
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const link = (to: string, label: string) => (
    <li key={to}>
      <NavLink to={to} end={to === '/'} className={({ isActive }) => cx('mobile-nav__link', isActive && 'is-active')}>
        <span>{label}</span>
        <ChevronRight size={16} aria-hidden />
      </NavLink>
    </li>
  );

  return (
    <Drawer open={open} onClose={onClose} title="Menu">
      <nav aria-label="Mobile">
        <ul className="mobile-nav__list">{PRIMARY_NAV.map((i) => link(i.to, i.label))}</ul>
        <div className="mobile-nav__heading">More</div>
        <ul className="mobile-nav__list">{MORE_NAV.map((i) => link(i.to, i.label))}</ul>
      </nav>

      <div className="mobile-nav__section">
        <span className="mobile-nav__heading">Show prices in</span>
        <CurrencyToggle value={currency} onChange={onCurrencyChange} labelled />
      </div>

      <div className="mobile-nav__account">
        {user ? (
          <>
            <div className="account-card">
              <Avatar name={user.name} size="md" />
              <div>
                <div className="account-card__name">{user.name}</div>
                {user.city && <div className="account-card__meta">{user.city} community</div>}
              </div>
            </div>
            <Button
              variant="outline"
              block
              onClick={() => {
                onClose();
                onSignOut();
              }}
            >
              <LogOut size={15} aria-hidden /> Sign out
            </Button>
          </>
        ) : (
          <>
            <Button
              block
              onClick={() => {
                onClose();
                onSignup();
              }}
            >
              Create free account
            </Button>
            <Button
              variant="outline"
              block
              onClick={() => {
                onClose();
                onLogin();
              }}
            >
              Log in
            </Button>
          </>
        )}
      </div>
    </Drawer>
  );
}
