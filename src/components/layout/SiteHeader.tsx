import { useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { ChevronDown, LogOut, Menu, ShoppingBag } from 'lucide-react';
import { MORE_NAV, PRIMARY_NAV } from '../../routes';
import { AuthUser, Currency } from '../../types';
import { PetItRightLogo } from '../PetItRightLogo';
import { Avatar, Button, CurrencyToggle, cx, Popover } from '../ui';
import { MobileNav } from './MobileNav';
import { MobileTabBar } from './MobileTabBar';

interface SiteHeaderProps {
  currency: Currency;
  onCurrencyChange: (c: Currency) => void;
  kitCount: number;
  onOpenKit: () => void;
  user: AuthUser | null;
  onLogin: () => void;
  onSignup: () => void;
  onSignOut: () => void;
}

export function SiteHeader({
  currency,
  onCurrencyChange,
  kitCount,
  onOpenKit,
  user,
  onLogin,
  onSignup,
  onSignOut,
}: SiteHeaderProps) {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const moreActive = MORE_NAV.some((item) => pathname.startsWith(item.to));

  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink to="/" className="brand-mark" aria-label="Pet It Right — home">
          <PetItRightLogo variant="header" />
        </NavLink>

        <nav className="main-nav" aria-label="Primary">
          <ul className="main-nav__list">
            {PRIMARY_NAV.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) => cx('main-nav__link', isActive && 'is-active')}>
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li>
              <Popover
                closeKey={pathname}
                trigger={(props) => (
                  <button
                    type="button"
                    {...props}
                    className={cx('main-nav__link', 'main-nav__more', moreActive && 'is-active')}
                  >
                    More <ChevronDown size={15} aria-hidden className="main-nav__chevron" />
                  </button>
                )}
              >
                <ul className="menu-list">
                  {MORE_NAV.map((item) => (
                    <li key={item.to}>
                      <NavLink to={item.to} className={({ isActive }) => cx('menu-item', isActive && 'is-active')}>
                        <span className="menu-item__label">{item.label}</span>
                        {item.description && <span className="menu-item__desc">{item.description}</span>}
                      </NavLink>
                    </li>
                  ))}
                </ul>
                <div className="menu-footer">
                  <span>Show prices in</span>
                  <CurrencyToggle value={currency} onChange={onCurrencyChange} labelled />
                </div>
              </Popover>
            </li>
          </ul>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="kit-btn"
            onClick={onOpenKit}
            aria-label={`Starter kit, ${kitCount} item${kitCount === 1 ? '' : 's'}`}
          >
            <ShoppingBag size={17} aria-hidden />
            <span className="kit-btn__label" aria-hidden>
              Kit
            </span>
            {kitCount > 0 && (
              <span className="kit-count" aria-hidden>
                {kitCount}
              </span>
            )}
          </button>

          <div className="header-account">
            {user ? (
              <Popover
                align="end"
                closeKey={pathname}
                trigger={(props) => (
                  <button type="button" {...props} className="account-trigger" aria-label={`Account: ${user.name}`}>
                    <Avatar name={user.name} />
                    <ChevronDown size={14} aria-hidden />
                  </button>
                )}
              >
                {(close) => (
                  <>
                    <div className="account-card">
                      <Avatar name={user.name} size="md" />
                      <div>
                        <div className="account-card__name">{user.name}</div>
                        {user.city && <div className="account-card__meta">{user.city} community</div>}
                      </div>
                    </div>
                    <div className="menu-footer">
                      <span>Show prices in</span>
                      <CurrencyToggle value={currency} onChange={onCurrencyChange} labelled />
                    </div>
                    <div className="menu-actions">
                      <Button
                        variant="ghost"
                        size="sm"
                        block
                        onClick={() => {
                          close();
                          onSignOut();
                        }}
                      >
                        <LogOut size={15} aria-hidden /> Sign out
                      </Button>
                    </div>
                  </>
                )}
              </Popover>
            ) : (
              <div className="auth-actions">
                <Button variant="ghost" size="sm" onClick={onLogin}>
                  Log in
                </Button>
                <Button size="sm" onClick={onSignup}>
                  Sign up
                </Button>
              </div>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            iconOnly
            className="menu-toggle"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={18} aria-hidden />
          </Button>
        </div>
      </div>

      <MobileTabBar
        kitCount={kitCount}
        onOpenKit={onOpenKit}
        menuOpen={mobileOpen}
        onOpenMenu={() => setMobileOpen(true)}
      />

      <MobileNav
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        currency={currency}
        onCurrencyChange={onCurrencyChange}
        user={user}
        onLogin={onLogin}
        onSignup={onSignup}
        onSignOut={onSignOut}
      />
    </header>
  );
}
