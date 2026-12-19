import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight, BedDouble, Bone, Check, Link2, Plus, Puzzle, Scissors, ShieldCheck, Star } from 'lucide-react';
import { AffiliateProduct, Currency, ProductCategory } from '../types';
import { formatMoney } from '../utils/format';
import { productCategoryTone } from './PetArtwork';
import { Button, cx } from './ui';

const CATEGORY_ICON: Record<ProductCategory, LucideIcon> = {
  Toys: Puzzle,
  'Leashes & Collars': Link2,
  'Food & Treats': Bone,
  'Beds & Habitat': BedDouble,
  'Grooming & Health': Scissors,
  'Safety & Tech': ShieldCheck,
};

const TIER_LABEL: Record<AffiliateProduct['starterTier'], string> = {
  'Mandatory Safety & Health': 'Must-have',
  'Daily Care & Nutrition': 'Daily care',
  'Enrichment & Comfort': 'Nice to have',
};

interface ProductCardProps {
  product: AffiliateProduct;
  currency: Currency;
  inKit: boolean;
  onToggleKit: (id: string) => void;
  /** Use the longer "why it matters" copy instead of the short note. */
  detailed?: boolean;
  owned?: boolean;
  onToggleOwned?: (id: string) => void;
}

export function ProductCard({ product, currency, inKit, onToggleKit, detailed, owned, onToggleOwned }: ProductCardProps) {
  const Icon = CATEGORY_ICON[product.category];
  const tone = productCategoryTone(product.category);
  const mustHave = product.starterTier === 'Mandatory Safety & Health';

  return (
    <article className={cx('prod', `tone--${tone}`, inKit && 'is-in-kit')}>
      <div className={cx('prod__band', product.imageUrl && 'prod__band--media')}>
        {product.imageUrl && <img className="prod__img" src={product.imageUrl} alt="" loading="lazy" decoding="async" />}
        <span className="prod__icon" aria-hidden>
          <Icon size={22} />
        </span>
        <span className="prod__category">{product.category}</span>
        {product.badge && <span className="prod__badge">{product.badge}</span>}
      </div>

      <div className="prod__body">
        <div className="prod__meta">
          <span className={cx('prod__tier', mustHave && 'prod__tier--must')}>{TIER_LABEL[product.starterTier]}</span>
          <span className="prod__rating" aria-label={`Rated ${product.rating} out of 5`}>
            <Star size={13} aria-hidden /> {product.rating.toFixed(1)}
          </span>
        </div>
        <h3 className="prod__name">{product.name}</h3>
        <p className="prod__desc">{detailed ? product.whyEssential : product.shortNote}</p>
      </div>

      <div className="prod__footer">
        <div className="prod__price-row">
          <strong className="prod__price">{formatMoney(product.priceInr, product.priceUsd, currency)}</strong>
          <span className="prod__dest" title={product.destinationDomain}>
            on {product.merchant}
          </span>
        </div>

        {onToggleOwned && (
          <label className="inline-check">
            <input type="checkbox" checked={!!owned} onChange={() => onToggleOwned(product.id)} />
            Already own this
          </label>
        )}

        <div className="prod__actions">
          <Button
            variant={inKit ? 'primary' : 'outline'}
            size="sm"
            aria-pressed={inKit}
            onClick={() => onToggleKit(product.id)}
          >
            {inKit ? <Check size={14} aria-hidden /> : <Plus size={14} aria-hidden />}
            {inKit ? 'In kit' : 'Add to kit'}
          </Button>
          <Button
            href={product.affiliateUrl}
            target="_blank"
            variant="accent"
            size="sm"
            aria-label={`Buy ${product.name} on ${product.merchant} (opens ${product.destinationDomain} in a new tab)`}
          >
            Buy <ArrowUpRight size={14} aria-hidden />
          </Button>
        </div>
      </div>
    </article>
  );
}
