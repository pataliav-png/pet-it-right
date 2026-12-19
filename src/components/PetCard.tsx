import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { ROUTES } from '../routes';
import { Currency, PetProfile } from '../types';
import { formatMoney } from '../utils/format';
import { shortName, speciesClass } from '../utils/pet';
import { cx } from './ui';

interface PetCardProps {
  pet: PetProfile;
  currency: Currency;
  /** Fit score, shown only when the visitor has taken the quiz. */
  score?: number;
  size?: 'md' | 'lg';
  className?: string;
}

export function PetCard({ pet, currency, score, size = 'md', className }: PetCardProps) {
  const tone = score === undefined ? '' : score >= 80 ? 'success' : score >= 65 ? 'warning' : 'danger';
  return (
    <Link
      to={ROUTES.pet(pet.id)}
      className={cx('pet-card', `pet-card--${size}`, 'species', speciesClass(pet.category), className)}
    >
      <div className="pet-card__media">
        <img src={pet.imageUrl} alt="" loading="lazy" />
        <span className="species-tag species-tag--overlay">{pet.category}</span>
        {score !== undefined && (
          <span className={cx('pet-card__score', `pet-card__score--${tone}`)}>{score}% fit</span>
        )}
      </div>
      <div className="pet-card__body">
        <h3 className="pet-card__name">{shortName(pet)}</h3>
        <div className="pet-card__meta">
          <span>{pet.careNeeded.level} care</span>
          <span aria-hidden>·</span>
          <span>
            {formatMoney(pet.monthlyMaintenance.inrMin, pet.monthlyMaintenance.usdMin, currency)}+/mo
          </span>
        </div>
      </div>
      <span className="pet-card__go" aria-hidden="true">
        <ArrowUpRight size={18} />
      </span>
    </Link>
  );
}
