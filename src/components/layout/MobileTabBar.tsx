import { NavLink } from 'react-router';
import { Compass, Home, Menu, ShoppingBag, Sparkles } from 'lucide-react';
import { ROUTES } from '../../routes';
import { cx } from '../ui';

interface MobileTabBarProps {
  kitCount: number;
  onOpenKit: () => void;
  menuOpen: boolean;
  onOpenMenu: () => void;
}

/** Floating bottom tab bar shown on small screens. */
export function MobileTabBar({ kitCount, onOpenKit, menuOpen, onOpenMenu }: MobileTabBarProps) {
  const tab = ({ isActive }: { isActive: boolean }) => cx('tabbar__item', isActive && 'is-active');
  return (
    <nav className="tabbar" aria-label="Quick navigation">
      <NavLink to="/" end className={tab}>
        <Home size={20} aria-hidden />
        <span>Home</span>
      </NavLink>
      <NavLink to={ROUTES.pets} className={tab}>
        <Compass size={20} aria-hidden />
        <span>Explore</span>
      </NavLink>
      <NavLink to={ROUTES.match} className={({ isActive }) => cx('tabbar__item tabbar__item--main', isActive && 'is-active')}>
        <span className="tabbar__main-icon">
          <Sparkles size={20} aria-hidden />
        </span>
        <span>Match</span>
      </NavLink>
      <button
        type="button"
        className="tabbar__item"
        onClick={onOpenKit}
        aria-label={`Starter kit, ${kitCount} item${kitCount === 1 ? '' : 's'}`}
      >
        <span className="tabbar__icon-wrap">
          <ShoppingBag size={20} aria-hidden />
          {kitCount > 0 && (
            <span className="tabbar__badge" aria-hidden>
              {kitCount}
            </span>
          )}
        </span>
        <span aria-hidden>Kit</span>
      </button>
      <button type="button" className="tabbar__item" onClick={onOpenMenu} aria-expanded={menuOpen} aria-label="Open menu">
        <Menu size={20} aria-hidden />
        <span aria-hidden>Menu</span>
      </button>
    </nav>
  );
}
