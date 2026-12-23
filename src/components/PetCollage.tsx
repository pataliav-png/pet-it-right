import { PET_PROFILES } from '../data/pets';
import { cx } from './ui';

/** One pet from every species, so no single breed stands in for the whole site. */
const COLLAGE_IDS = [
  'australian-shepherd',
  'indie-cat',
  'sun-conure',
  'holland-lop',
  'golden-retriever',
  'red-footed-tortoise',
  'fancy-goldfish',
  'jersey-cow',
  'lime-butterfly',
];

const COLLAGE = COLLAGE_IDS.flatMap((id) => PET_PROFILES.find((p) => p.id === id) ?? []);

export function PetCollage({ className }: { className?: string }) {
  return (
    <div className={cx('pet-collage', className)} aria-hidden>
      {COLLAGE.map((p) => (
        <img key={p.id} src={p.imageUrl} alt="" />
      ))}
    </div>
  );
}
