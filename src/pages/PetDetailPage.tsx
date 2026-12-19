import { useMemo } from 'react';
import { useParams } from 'react-router';
import { PetDetailsView } from '../components/PetDetailsView';
import { PET_PROFILES } from '../data/pets';
import { AffiliateProduct, Currency, PetMatchResult } from '../types';
import { shortName } from '../utils/pet';
import { usePageTitle } from '../utils/usePageTitle';
import NotFoundPage from './NotFoundPage';

interface PetDetailPageProps {
  products: AffiliateProduct[];
  currency: Currency;
  /** Present only once the visitor has taken the quiz. */
  matchResults?: PetMatchResult[];
  kitIds: string[];
  onToggleKit: (id: string) => void;
  ownedIds: string[];
  onToggleOwned: (id: string) => void;
}

export default function PetDetailPage({ matchResults, ...props }: PetDetailPageProps) {
  const { petId = '' } = useParams();
  const pet = PET_PROFILES.find((p) => p.id === petId);
  usePageTitle(pet ? shortName(pet) : 'Pet not found', pet?.tagline);
  const scores = useMemo(
    () => (matchResults ? Object.fromEntries(matchResults.map((r) => [r.pet.id, r.score])) : undefined),
    [matchResults]
  );

  if (!pet) {
    return (
      <NotFoundPage
        title="Pet not found"
        message="We couldn’t find that pet profile. Browse all breeds and species instead."
      />
    );
  }

  return (
    <div className="page fade-in" key={pet.id}>
      <PetDetailsView
        {...props}
        pet={pet}
        matchInfo={matchResults?.find((m) => m.pet.id === pet.id)}
        scores={scores}
      />
    </div>
  );
}
