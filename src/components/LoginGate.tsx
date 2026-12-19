import React from 'react';
import { Lock, LogIn, UserPlus } from 'lucide-react';
import type { AuthMode } from './AuthModal';
import type { AuthUser } from '../types';

interface LoginGateProps {
  user: AuthUser | null;
  /** What the visitor unlocks, e.g. "Pet Gear". */
  feature: string;
  blurb: string;
  /** A few images to tease behind the lock. */
  previewImages: string[];
  onRequireAuth: (mode: AuthMode, reason?: string) => void;
  children: React.ReactNode;
}

/** Shows its children only to signed-in visitors; everyone else sees a friendly lock screen. */
export const LoginGate: React.FC<LoginGateProps> = ({ user, feature, blurb, previewImages, onRequireAuth, children }) => {
  if (user) return <>{children}</>;

  return (
    <section className="gate fade-in" aria-labelledby="gate-title">
      <div className="gate__preview" aria-hidden>
        {previewImages.slice(0, 6).map((src) => (
          <img key={src} src={src} alt="" loading="lazy" />
        ))}
      </div>
      <div className="gate__card">
        <span className="gate__icon" aria-hidden>
          <Lock size={22} />
        </span>
        <h1 id="gate-title" className="gate__title">
          Log in to see {feature}
        </h1>
        <p className="gate__text">{blurb}</p>
        <div className="gate__actions">
          <button
            type="button"
            className="btn-primary"
            onClick={() => onRequireAuth('signup', `Create a free account to unlock ${feature}.`)}
          >
            <UserPlus size={16} aria-hidden /> Sign up free
          </button>
          <button
            type="button"
            className="btn-outline"
            onClick={() => onRequireAuth('login', `Log in to unlock ${feature}.`)}
          >
            <LogIn size={16} aria-hidden /> Log in
          </button>
        </div>
        <p className="gate__fine">Free forever · takes 20 seconds</p>
      </div>
    </section>
  );
};
