import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Currency, PetProfile } from '../types';
import { PetCard } from './PetCard';
import { Button } from './ui';

interface PetCarouselProps {
  pets: PetProfile[];
  currency: Currency;
  label: string;
  scores?: Record<string, number>;
}

/** Horizontal scroll-snap row with previous/next buttons. Native scroll stays usable. */
export function PetCarousel({ pets, currency, label, scores }: PetCarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  return (
    <div className="carousel" role="region" aria-roledescription="carousel" aria-label={label}>
      <ul ref={trackRef} className="carousel__track">
        {pets.map((pet) => (
          <li key={pet.id} className="carousel__item">
            <PetCard pet={pet} currency={currency} score={scores?.[pet.id]} />
          </li>
        ))}
      </ul>
      <div className="carousel__controls">
        <Button variant="outline" size="sm" iconOnly aria-label="Previous pets" onClick={() => scrollBy(-1)}>
          <ChevronLeft size={18} aria-hidden />
        </Button>
        <Button variant="outline" size="sm" iconOnly aria-label="Next pets" onClick={() => scrollBy(1)}>
          <ChevronRight size={18} aria-hidden />
        </Button>
      </div>
    </div>
  );
}
